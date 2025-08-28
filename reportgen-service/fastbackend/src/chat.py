from pydantic import BaseModel, Field
from langfuse.llama_index import LlamaIndexInstrumentor
from settings import ChatSettings
import logging
from llama_index.core.schema import NodeWithScore, TextNode
import typing as tp
from utils.common import run_io_tasks_in_parallel, log_time, response_dump_json
import json
import os
import time

logger = logging.getLogger(__name__)


class APIChatResponse(BaseModel):
    nodes: tp.List[tp.Dict] = Field(default=[])
    response: str = Field(default="")
    nodes_mask: tp.Optional[tp.List[bool]] = Field(default=None)
    next_questions: tp.Optional[tp.List[str]] = None


log_instrumentor = LlamaIndexInstrumentor(
    public_key=os.environ.get("LANGFUSE_PUBLIC_KEY", None),
    host=os.environ.get("LANGFUSE_HOST", None),
    secret_key=os.environ.get("LANGFUSE_SECRET_KEY", None),
)


def preprocess_candidates(candidates: tp.List[tp.Union[TextNode, NodeWithScore]]):
    for i, can in enumerate(candidates):
        if not hasattr(candidates[i], "node"):
            candidates[i] = NodeWithScore(node=can)
    for i, can in enumerate(candidates):
        _can = can.node
        src = _can.metadata.get("src", "")
        if src:
            src = "Nguồn: " + src.replace(".", "_") + "\n\n"
        else:
            src = ""
        chapter = _can.metadata.get("chapter", "")
        if chapter and chapter != "none":
            chapter = "Chapter: " + chapter.replace(".", "_") + "\n\n"
        else:
            chapter = ""
        if hasattr(candidates[i], "node"):
            candidates[i].node.text = (
                src + chapter + _can.metadata.get("raw_text", _can.text)
            )
        else:
            candidates[i].text = (
                src + chapter + _can.metadata.get("raw_text", _can.text)
            )
        candidates[i].node.excluded_llm_metadata_keys.extend(
            [
                "src",
                "vector_rank",
                "vector_score",
                "bm25_rank",
                "bm25_score",
                "retrieval_rank",
                "retrieval_score",
            ]
        )
        can.node.text = f"Tài liệu số [{i+1}]\n\n" + can.node.text
        if code := can.node.metadata.get("code"):
            can.node.text += "\n\n" + code
    return candidates


def call_object_func(settings, func, **kwargs):
    with log_time(f"Call {func}"):
        result = getattr(settings, func)(**kwargs)
        logger.info(str((settings, func, kwargs)) + " -> " + str(result))
        return getattr(settings, func)(**kwargs)


def _retrieve(chat_settings: ChatSettings, query: str, data: dict):
    response_nodes = None
    candidates = []
    result = run_io_tasks_in_parallel(
        tasks=[
            call_object_func,
            call_object_func,
            call_object_func,
        ],
        task_kwargs=[
            {"settings": chat_settings, "func": "search_google", "query": query},
            {"settings": chat_settings, "func": "retrieve_to_dict", "query": query},
        ],
    )
    online_documents = result[0]
    candidates: tp.Union[tp.Dict] = result[1]
    candidates: NodeWithScore = [
        _recover_text_node_with_score_from_dict(item) for item in candidates
    ]
    if chat_settings.top_n and chat_settings.top_n > 0:
        candidates = candidates[: chat_settings.top_n]
    candidates = preprocess_candidates(candidates)
    online_nodes = [
        NodeWithScore(
            node=TextNode(
                **doc,
                score=1,
                excluded_llm_metadata_keys=[
                    "src",
                    "vector_rank",
                    "vector_score",
                    "bm25_rank",
                    "bm25_score",
                    "retrieval_rank",
                    "retrieval_score",
                ],
            )
        )
        for doc in online_documents
    ]
    candidates = online_nodes + candidates
    return {
        "candidates": candidates,
        "response_nodes": response_nodes,
    }


def question_and_answer(data: dict):
    with log_instrumentor.observe(
        trace_id=str(time.time()),
        session_id="question_and_answer",
        user_id="backend-api-user",
        update_parent=False,
    ):
        query = data.pop("query")
        chat_settings = ChatSettings()
        chat_settings.updateParams(**data)
        retrieval_result = _retrieve(
            chat_settings=chat_settings, query=query, data=data
        )
        candidates = retrieval_result["candidates"]
        response_nodes = retrieval_result.get("response_nodes", None)
        logger.info("Sending contexts for completion request")
        submit_contexts = response_nodes + candidates if response_nodes else candidates
        with log_time("Call gpt"):
            response = chat_settings.generate(
                query=query, data=data, candidates=submit_contexts
            )

        for can in candidates:
            source = can.metadata.get("source")
            if source == "internet":
                result_text = (
                    f"Link tham khảo: [Link]({can.metadata.get('duong_dan','')})"
                )
            else:
                result_text = can.text
            can.metadata["cite"] = result_text.replace("#", "")
        return APIChatResponse(
            nodes=[can.to_dict() for can in candidates],
            response=response,
        )


def _streaming_question_and_answer(data: dict):
    with log_instrumentor.observe(
        trace_id=str(time.time()),
        session_id="streaming_question_and_answer",
        user_id="backend-api-user",
        update_parent=False,
    ):
        yield {
            "state": "SEARCHING",
            "metadata": {},
        }
        query = data.pop("query")
        chat_settings = ChatSettings()
        chat_settings.updateParams(**data)
        retrieval_result = _retrieve(
            chat_settings=chat_settings, query=query, data=data
        )
        candidates = retrieval_result["candidates"]
        response_nodes = retrieval_result.get("response_nodes", None)
        logger.info("Sending contexts for completion request")
        for can in candidates:
            source = can.metadata.get("source")
            if source == "internet":
                result_text = (
                    f"Link tham khảo: [Link]({can.metadata.get('duong_dan','')})"
                )
            else:
                result_text = can.text
            can.metadata["cite"] = result_text.replace("#", "")
        yield {
            "state": "SEARCHING",
            "metadata": {"nodes": [can.to_dict() for can in candidates]},
        }
        submit_contexts = response_nodes + candidates if response_nodes else candidates
        yield {
            "state": "THINKING",
            "metadata": {},
        }
        with log_time("Call gpt"):
            for text in chat_settings.streaming_generate(
                query=query, data=data, candidates=submit_contexts
            ):
                yield {
                    "state": "RESULT",
                    "metadata": {"response": text},
                }


@response_dump_json
def streaming_question_and_answer(data: dict):
    return _streaming_question_and_answer(data=data)


def _recover_text_node_with_score_from_dict(node: tp.Dict):
    node["node"] = TextNode.from_dict(node["node"])
    return NodeWithScore.from_dict(node)


def regen(data: dict):
    with log_instrumentor.observe(
        trace_id=str(time.time()),
        session_id="regen",
        user_id="backend-api-user",
        update_parent=False,
    ):
        query = data.pop("query")
        candidates = data.pop("nodes", [])
        masks = data.pop("nodes_mask")
        candidates = [
            _recover_text_node_with_score_from_dict(can) for can in candidates
        ]
        if not masks:
            masks = [True for _ in candidates]
        chat_settings = ChatSettings()
        chat_settings.updateParams(**data)
        response = chat_settings.generate(
            query=query,
            data=data,
            candidates=[req for req, mask in zip(candidates, masks) if mask != False],
        )
        for can in candidates:
            source = can.metadata.get("source")
            if source == "internet":
                result_text = (
                    f"Link tham khảo: [Link]({can.metadata.get('duong_dan','')})"
                )
            else:
                result_text = can.text
            can.metadata["cite"] = result_text.replace("#", "")
        return APIChatResponse(
            nodes=[can.to_dict() for can in candidates],
            response=response,
            nodes_mask=masks,
        )


@response_dump_json
def streaming_regen(data: dict):
    with log_instrumentor.observe(
        trace_id=str(time.time()), session_id="regen", user_id="backend-api-user"
    ):
        query = data.pop("query")
        candidates = data.pop("nodes", [])
        masks = data.pop("nodes_mask")
        candidates = [
            _recover_text_node_with_score_from_dict(can) for can in candidates
        ]
        if not masks:
            masks = [True for _ in candidates]
        chat_settings = ChatSettings()
        chat_settings.updateParams(**data)
        for can in candidates:
            source = can.metadata.get("source")
            if source == "internet":
                result_text = (
                    f"Link tham khảo: [Link]({can.metadata.get('duong_dan','')})"
                )
            else:
                result_text = can.text
            can.metadata["cite"] = result_text.replace("#", "")
        yield {"nodes": [can.to_dict() for can in candidates], "progress": 0.5}
        for text in chat_settings.streaming_generate(
            query=query, data=data, candidates=candidates
        ):
            yield {"generate": text, "progress": 1}
