from pydantic import Field
from llama_index.embeddings.openai import OpenAIEmbedding
import json
from lib.llm_client.prompts import *
import logging
import re
import typing as tp
from llama_index.core.schema import NodeWithScore
from llama_index.core.base.response.schema import StreamingResponse
from llama_index.core.prompts.base import PromptTemplate
from llama_index.core.indices.prompt_helper import PromptHelper
from llama_index.core.response_synthesizers import CompactAndRefine
from llama_index.core.response_synthesizers import ResponseMode
from llama_index.core.response_synthesizers import get_response_synthesizer
from llama_index.embeddings.text_embeddings_inference import TextEmbeddingsInference
from lib.retrieval_handler.retriever import RRFRetriever
from lib.retrieval_handler.knowledge_db import KnowledgeDb
from lib.websearch import websearch
from lib.llm_client import llm_factory as original_llm_factory
import os
from fastapi import HTTPException
from dotenv import load_dotenv
from utils.common import slugify
from lib.kvstore.base import BaseKVStore
from lib.kvstore import kvstore_client_factory
from lib.kvstore.exception import NoNodeError

logger = logging.getLogger(__name__)

load_dotenv()
LLM_API_KEY = os.environ.get("OPENAI_API_KEY", "").strip()
URL_WEAVIATE = os.environ["WEAVIATE_URL"]
USER_COLLECTION_WEAVIATE = os.environ["WEAVIATE_USER_COLLECTION"]
EMBEDDING_MODEL = os.environ["EMBEDDINGS_MODEL"]
EMBEDDING_MODEL_PROVIDER = os.environ.get("EMBEDDINGS_PROVIDER")
LLM_MODEL = os.environ["LLM_MODEL"]
KV_HOST = os.environ.get("KV_HOST", os.environ["ZOOKEEPER_HOST"])
LLM_BASE_URL = os.environ.get("LLM_BASE_URL", None)
LLM_PROVIDER = os.environ.get("LLM_PROVIDER", "openai")
EMBEDDING_MODEL_BASE_URL = os.environ.get("EMBEDDINGS_BASE_URL")
FILE_API = os.environ["FILE_API_URL"]
LIGHTRAG_API_URL = os.environ["LIGHTRAG_API"]


def llm_factory(system_prompt: str, **generate_kwargs):
    return original_llm_factory(
        provider=LLM_PROVIDER,
        model=LLM_MODEL,
        api_base=LLM_BASE_URL,
        api_key=LLM_API_KEY,
        system_prompt=system_prompt,
        **generate_kwargs,
    )


__all__ = ["ChatSettings"]


def suspendlogging(func):
    from functools import wraps

    @wraps(func)
    def inner(*args, **kwargs):
        logging.disable(logging.DEBUG)
        try:
            return func(*args, **kwargs)
        finally:
            logging.disable(logging.NOTSET)

    return inner


def settingproperty(
    name: str,
    base_default_value,
    type,
    targetfunc: str,
    pydantic_definition_kwargs: tp.Dict = {},
):
    name = slugify(name)
    attribute_name = "_" + name
    default_attribute_name = "default_" + name

    def default_getter(self):
        kv_client: BaseKVStore = self.kv_client
        if kv_client:
            node_path = f"/fastbackend/{name}"
            try:
                value = kv_client.get(node_path)
                logger.info(f"Got config from the storage, {name}: {json.dumps(value)}")
                if not value:
                    raise NoNodeError()
            except NoNodeError as e:
                value = base_default_value
                kv_client.create(node_path, base_default_value)
                logger.info(
                    f"No config provided. Setting config to the storage, {name}: {json.dumps(base_default_value,ensure_ascii=True)}"
                )
            except Exception as e:
                logger.warning(e)
                value = base_default_value
        else:
            raise Exception("No storage for config is provided")
        return value

    def default_setter(self, value):
        kv_client: BaseKVStore = self.kv_client
        kv_client.create(f"/fastbackend/{name}", value)
        logger.info(
            f"Setting config to the storage, {name}: {json.dumps(base_default_value,ensure_ascii=True)}"
        )

    default_prop = property(default_getter, default_setter)

    def getter(self):
        value = getattr(self, attribute_name, None)
        # Might be unneccesary due to the current implementation of setter
        if value is None:
            return getattr(self, default_attribute_name)
        return value

    def setter(self, value):
        """
        setting value to DEFAULT if the setting value is None
        """
        if value is not None:
            try:
                value = type(value)
            except:
                pass
            setattr(self, attribute_name, value)
        else:
            setattr(self, attribute_name, getattr(self, default_attribute_name))

    prop = property(getter, setter)

    def decorator(cls):
        getattr(cls, f"component_dict", {})[name] = (
            tp.Optional[type],
            Field(
                default=None,
                examples=[base_default_value],
                **pydantic_definition_kwargs,
            ),
        )
        if targetfunc:
            targetList = getattr(cls, f"{targetfunc}_list", [])
            if not targetfunc:
                setattr(cls, f"{targetfunc}_list", targetList)
            targetList.append(name)
        setattr(cls, default_attribute_name, default_prop)
        setattr(cls, name, prop)
        return cls

    return decorator


@settingproperty(
    name="logging_level",
    base_default_value=logging.DEBUG,
    type=tp.Union[str | int],
    targetfunc=None,
    pydantic_definition_kwargs={"json_schema_extra": {"_hidden_from_setting": True}},
)
@settingproperty(
    name="frequency_penalty",
    base_default_value=1.1,
    type=float,
    targetfunc="_updateLLM",
    pydantic_definition_kwargs={
        "le": 2.0,
        "ge": 1.0,
        "description": "Reduces the likelihood of repeating prompt text or getting stuck in a loop",
    },
)
@settingproperty(
    name="is_online_search_enabled",
    base_default_value=False,
    type=tp.Any,
    targetfunc=None,
    pydantic_definition_kwargs={"json_schema_extra": {"_hidden_from_setting": True}},
)
@settingproperty(
    name="top_k",
    base_default_value=50,
    type=int,
    targetfunc="_updateLLMExtra",
    pydantic_definition_kwargs={
        "le": 100,
        "ge": 0,
        "description": "Limits the number of choices for the next predicted word or token",
    },
)
@settingproperty(
    name="max_tokens",
    base_default_value=16384,
    type=int,
    targetfunc="_updateLLM",
    pydantic_definition_kwargs={
        "ge": 256,
        "description": "Adjusts the number of output tokens",
    },
)
@settingproperty(
    name="top_p",
    base_default_value=0.9,
    type=float,
    targetfunc="_updateLLM",
    pydantic_definition_kwargs={
        "le": 1,
        "ge": 0,
        "description": "Adjusts number of choices for each predicted token",
    },
)
@settingproperty(
    name="temperature",
    base_default_value=0.9,
    type=float,
    targetfunc="_updateLLM",
    pydantic_definition_kwargs={
        "le": 2,
        "ge": 0,
        "description": "Creativity and randomness of the response",
    },
)
@settingproperty(
    name="system_prompt",
    base_default_value=VIETNAMESE_SYSTEM_PROMPT,
    type=str,
    targetfunc=None,
    pydantic_definition_kwargs={"description": "System prompt for LLM."},
)
@settingproperty(
    name="agent_context",
    base_default_value="Bạn là một chuyên gia phân tích cộng đồng chuyên về lĩnh vực pháp lý. Bạn có kỹ năng trong việc lập bản đồ mạng xã hội, hiểu rõ các khung pháp lý và thực hiện phân tích các bên liên quan. Bạn thành thạo trong việc giúp mọi người xác định các mối quan hệ và cấu trúc trong các cộng đồng quan tâm, đặc biệt là khi điều hướng các môi trường pháp lý phức tạp. Các câu trả lời của bạn cần phân tích thật chi tiết và tỉ mỉ.",
    type=str,
    targetfunc=None,
    pydantic_definition_kwargs={
        "description": "Context for LLM, usually appended into system prompt"
    },
)
@settingproperty(
    name="prompt",
    base_default_value=VIETNAMESE_QA_PROMPT,
    type=str,
    targetfunc=None,
    pydantic_definition_kwargs={
        "description": "User prompt for LLM. Have no effect if citation or agent mode is on"
    },
)
@settingproperty(
    name="refine_prompt",
    base_default_value=VIETNAMESE_REFINE_PROMPT,
    type=str,
    targetfunc=None,
    pydantic_definition_kwargs={
        "description": "Refine prompt for LLM. Have no effect if citation or agent mode is on"
    },
)
@settingproperty(
    name="citation_prompt",
    base_default_value=VIETNAMESE_CITATION_QA_PROMPT_COMBINED,
    type=str,
    targetfunc=None,
    pydantic_definition_kwargs={
        "description": "User prompt for LLM. Have no effect if citation or agent mode is on"
    },
)
@settingproperty(
    name="citation_refine_prompt",
    base_default_value=VIETNAMESE_CITATION_REFINE_PROMPT_COMBINED,
    type=str,
    targetfunc=None,
    pydantic_definition_kwargs={
        "description": "Refine prompt for LLM. Have no effect if citation or agent mode is on"
    },
)
@settingproperty(
    name="retriever_top_k",
    base_default_value=50,
    type=int,
    targetfunc="_updateRetriever",
    pydantic_definition_kwargs={
        "le": 200,
        "ge": 1,
        "description": "Limits top choices after two-mode fusion",
    },
)
@settingproperty(
    name="retriever_top_k_temp",
    base_default_value=100,
    type=int,
    targetfunc="_updateRetriever",
    pydantic_definition_kwargs={
        "le": 200,
        "ge": 1,
        "description": "Limits top choices for each retrieval mode before fusion",
    },
)
@settingproperty(
    name="dense_weight",
    base_default_value=0.9,
    type=float,
    targetfunc="_updateRetriever",
    pydantic_definition_kwargs={
        "le": 1,
        "ge": 0,
        "description": "Adjusts weights of dense retrieval vs. sparsity retrieval",
    },
)
@settingproperty(
    name="top_n",
    base_default_value=10,
    type=int,
    targetfunc="_updateRerank",
    pydantic_definition_kwargs={
        "ge": 1,
        "description": "Limits the number of top choices before ingesting to LLMs",
    },
)
@settingproperty(
    name="is_citation",
    base_default_value=False,
    type=bool,
    targetfunc="_other_list",
    pydantic_definition_kwargs={"description": "Enable citation"},
)
class ChatSettings:
    kv_client = kvstore_client_factory(KV_HOST) if KV_HOST else None
    component_dict: tp.Dict[str, tp.Any] = {}

    _updateLLM_list = []
    _updateLLMExtra_list = []
    _updateRetriever_list = []
    _updateRerank_list = []
    _other_list = []
    space_id: tp.Optional[str] = "None"

    def changeDefaultSetting(self, new_settings: tp.Dict[str, tp.Any]):
        ns = {}
        if self.kv_client:
            for k, v in new_settings.items():
                # Filter unset variables
                if v is not None:
                    ns[f"/fastbackend/{k}"] = v
            logger.info("Changing default settings.")
            return self.kv_client.set_batch(ns)
        else:
            raise HTTPException(
                status_code=503, detail="No configured storage for config!"
            )

    def __init__(self):
        self._updateLLM()
        if EMBEDDING_MODEL_PROVIDER == "openai":
            self.embed_model = OpenAIEmbedding(
                api_base=EMBEDDING_MODEL_BASE_URL,
                api_key=LLM_API_KEY,
                model_name=EMBEDDING_MODEL,
            )
        else:
            if not EMBEDDING_MODEL_PROVIDER == "tei":
                logger.warning(
                    "No valid provider for embedding specified, fallback to tei."
                )
            self.embed_model = TextEmbeddingsInference(
                model_name=EMBEDDING_MODEL,
                base_url=EMBEDDING_MODEL_BASE_URL,
            )
        if URL_WEAVIATE and USER_COLLECTION_WEAVIATE:
            self.index_user = KnowledgeDb(
                vector_store_url=URL_WEAVIATE,
                index_name=USER_COLLECTION_WEAVIATE,
                space_id=str(self.space_id),
                embed_model=self.embed_model,
            ).index
            self.retriever_user = RRFRetriever(
                self.index_user,
                **{k: getattr(self, k) for k in self._updateRetriever_list},
            )

    def _updateLLM(self):
        self.generate_kwargs = {
            **{k: getattr(self, k) for k in self._updateLLM_list},
            **{
                "extra_headers": {
                    k: str(getattr(self, k)) for k in self._updateLLMExtra_list
                }
            },
        }
        self.llm = llm_factory(
            system_prompt=self.agent_context + "\n\n" + self.system_prompt,
            **self.generate_kwargs,
        )

    def _updateRetriever(self):
        if URL_WEAVIATE and USER_COLLECTION_WEAVIATE:
            self.retriever_user = RRFRetriever(
                self.index_user,
                **{k: getattr(self, k) for k in self._updateRetriever_list},
            )

    def updateParams(self, **kwargs):
        for k, v in kwargs.items():
            setattr(self, k, v)
        logging.basicConfig(level=self.logging_level)
        self.space_id = kwargs.get("space_id")
        self._updateLLM()
        self._updateRetriever()

    def generate(
        self,
        query: str,
        candidates: tp.List[NodeWithScore],
        data: tp.Optional[dict] = None,
        is_citation: tp.Optional[bool] = None,
    ):
        is_citation = self.is_citation
        # Init synthesizer here to avoid race condition
        synthesizer: CompactAndRefine = get_response_synthesizer(
            llm=self.llm,
            text_qa_template=PromptTemplate(
                self.citation_prompt if is_citation else self.prompt
            ),
            refine_template=PromptTemplate(
                self.citation_refine_prompt if is_citation else self.refine_prompt
            ),
            response_mode=ResponseMode.COMPACT,
            streaming=False,
        )
        response = str(synthesizer.synthesize(query, candidates))
        # Avoid openai markdown block in output
        response = response.replace(r"```markdown", "")
        response = re.sub(r"(\n+|`+)", "\n\n", response)
        return response.strip()

    def streaming_generate(
        self,
        query: str,
        candidates: tp.List[NodeWithScore],
        data: tp.Optional[dict] = None,
        is_citation: tp.Optional[bool] = None,
    ):
        is_citation = self.is_citation
        synthesizer: CompactAndRefine = get_response_synthesizer(
            llm=self.llm,
            text_qa_template=PromptTemplate(
                self.citation_prompt if is_citation else self.prompt
            ),
            refine_template=PromptTemplate(
                self.citation_refine_prompt if is_citation else self.refine_prompt
            ),
            response_mode=ResponseMode.COMPACT,
            streaming=True,
        )
        response: StreamingResponse = synthesizer.synthesize(query, candidates)
        yield from response.response_gen

    def retrieve(self, query: str):
        if not getattr(self, "retriever_user", None):
            return []
        return self.retriever_user.retrieve(
            query,
        )

    def retrieve_to_dict(self, query: str):
        return [item.to_dict() for item in self.retrieve(query)]

    def search_google(self, query):
        logger.warning("search_google " + query)
        is_online_search_enabled = str(self.is_online_search_enabled)
        if isinstance(is_online_search_enabled, str):
            is_online_search_enabled = is_online_search_enabled.lower()
            if "auto" in is_online_search_enabled:
                router = llm_factory(system_prompt=self.online_routing_system_prompt)
                prompt_prefix = ""
                try:
                    prompt_prefix = (
                        "Knowing that you have the following documents: \n" + "\n\n"
                    )
                except:
                    pass
                response = str(
                    router.complete(
                        prompt_prefix
                        + self.online_routing_user_prompt.format(query=query)
                    )
                )
                logger.info(f"Should agent search google? {response}")
                is_online_search_enabled = "yes" in response
            else:
                is_online_search_enabled = "true" in is_online_search_enabled
        if is_online_search_enabled:
            return websearch(query)
        else:
            return []
