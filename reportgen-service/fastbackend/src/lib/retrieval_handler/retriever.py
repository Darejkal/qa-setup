from contextlib import contextmanager
from llama_index.core.retrievers import QueryFusionRetriever, BaseRetriever
from llama_index.core.base.base_retriever import BaseRetriever
from llama_index.core import VectorStoreIndex
from llama_index.core.data_structs.data_structs import IndexDict
from llama_index.core.indices.utils import log_vector_store_query_result
from llama_index.core.schema import NodeWithScore, ObjectType
from llama_index.core.bridge.pydantic import Field
from llama_index.core.vector_stores.types import VectorStoreQueryResult
from llama_index.core.schema import NodeWithScore, QueryBundle
from llama_index.core.data_structs import Node
from typing import List, Optional, Dict, Tuple
from llama_index.core.postprocessor.types import BaseNodePostprocessor
from llama_index.core.callbacks import CBEventType, EventPayload
import logging
from utils.common import run_io_tasks_in_threads
from llama_index.core.embeddings import MockEmbedding

logger = logging.getLogger(__name__)


class RRFRetriever(BaseRetriever):
    def __init__(
        self,
        index: VectorStoreIndex,
        retriever_top_k_temp=100,
        retriever_top_k=10,
        k=60,
        dense_weight=0.9,
    ):
        self.index = index
        self.top_k_temp = retriever_top_k_temp
        self.top_k_final = retriever_top_k
        self.vector_retriever = index.as_retriever(
            similarity_top_k=self.top_k_temp, vector_store_query_mode="default"
        )
        _sparse_vector_store = index.vector_store.__class__.model_validate(
            index.vector_store.model_dump()
        )

        _sparse_vector_store.is_embedding_query = False
        _sparse_index = VectorStoreIndex.from_vector_store(
            vector_store=_sparse_vector_store, embed_model=MockEmbedding(embed_dim=1536)
        )
        self.bm25_retriever = _sparse_index.as_retriever(
            similarity_top_k=self.top_k_temp,
            vector_store_query_mode="sparse",
            embed_model=MockEmbedding(embed_dim=1536),
        )
        self.k = k
        self.weights = [dense_weight, 1 - dense_weight]
        super().__init__()

    def _retrieve(self, query, **kwargs):
        vector_nodes, bm25_nodes = run_io_tasks_in_threads(
            [
                self.vector_retriever._retrieve,
                self.bm25_retriever._retrieve,
            ],
            [{"query_bundle": query, **kwargs}, {"query_bundle": query, **kwargs}],
        )

        dict_nodes = {}
        for id, node in enumerate(vector_nodes):
            node.metadata["vector_rank"] = id + 1
            node.metadata["vector_score"] = node.score
            node.score = 1.0 / (id + 1 + self.k)
            dict_nodes[node.node_id] = node

        for id, node in enumerate(bm25_nodes):
            if node.node_id in dict_nodes:
                fusion_node = dict_nodes[node.node_id]
            else:
                fusion_node = node
                fusion_node.metadata["vector_score"] = 0
                fusion_node.score = 0
            fusion_node.metadata["bm25_rank"] = id + 1
            fusion_node.metadata["bm25_score"] = node.score
            fusion_node.score = (
                fusion_node.score * self.weights[0]
                + (1.0 / (id + 1 + self.k)) * self.weights[1]
            )
            dict_nodes[node.node_id] = fusion_node

        all_nodes = sorted(dict_nodes.values(), key=lambda x: -x.score)[
            : self.top_k_final
        ]
        for can in all_nodes:
            can.metadata["source"] = "retrieval"
        return all_nodes

    def _build_node_list_from_query_result(
        self, query_result: VectorStoreQueryResult
    ) -> List[NodeWithScore]:
        if query_result.nodes is None:
            # NOTE: vector store does not keep text and returns node indices.
            # Need to recover all nodes from docstore
            if query_result.ids is None:
                raise ValueError(
                    "Vector store query result should return at "
                    "least one of nodes or ids."
                )
            assert isinstance(self._index.index_struct, IndexDict)
            node_ids = [
                self._index.index_struct.nodes_dict[idx] for idx in query_result.ids
            ]
            nodes = self._docstore.get_nodes(node_ids)
            query_result.nodes = nodes
        else:
            # NOTE: vector store keeps text, returns nodes.
            # Only need to recover image or index nodes from docstore
            for i in range(len(query_result.nodes)):
                source_node = query_result.nodes[i].source_node
                if (not self._vector_store.stores_text) or (
                    source_node is not None and source_node.node_type != ObjectType.TEXT
                ):
                    node_id = query_result.nodes[i].node_id
                    if self._docstore.document_exists(node_id):
                        query_result.nodes[i] = self._docstore.get_node(
                            node_id
                        )  # type: ignore[index]

        log_vector_store_query_result(query_result)

        node_with_scores: List[NodeWithScore] = []
        for ind, node in enumerate(query_result.nodes):
            score: Optional[float] = None
            if query_result.similarities is not None:
                score = query_result.similarities[ind]
            node_new = Node.from_dict(node.to_dict())
            node_with_score = NodeWithScore(node=node_new, score=score)
            node_with_scores.append(node_with_score)

        return node_with_scores


DEFAULT_URL = "http://localhost:5555"


class BGERerank(BaseNodePostprocessor):
    base_url: str = Field(
        default=DEFAULT_URL,
        description="Base URL for the text embeddings service.",
    )

    top_n: int = Field(description="Number of nodes to return sorted by score.")

    timeout: float = Field(
        default=60.0,
        description="Timeout in seconds for the request.",
    )

    keep_retrieval_score: bool = Field(
        default=False,
        description="Whether to keep the retrieval score in metadata.",
    )

    truncate_text: bool = Field(
        default=True,
        description="Whether to truncate text or not when generating embeddings.",
    )

    def __init__(
        self,
        base_url: str = DEFAULT_URL,
        timeout: float = 600.0,
        top_n: int = 2,
        truncate_text: bool = True,
        keep_retrieval_score: Optional[bool] = False,
    ):
        super().__init__(
            base_url=base_url,
            timeout=timeout,
            top_n=top_n,
            truncate_text=truncate_text,
            keep_retrieval_score=keep_retrieval_score,
        )

    @classmethod
    def class_name(cls) -> str:
        return "TEIRerank"

    def _call_api(self, query: str, texts: List[str]) -> List[float] | Dict:
        import httpx

        headers = {"Content-Type": "application/json", "accept": "application/json"}

        json_data = {"query": query, "texts": texts, "truncate": self.truncate_text}

        with httpx.Client() as client:
            response = client.post(
                f"{self.base_url}/rerank",
                headers=headers,
                json=json_data,
                timeout=self.timeout,
            )

        return response.json()

    def _postprocess_nodes(
        self,
        nodes: List[NodeWithScore],
        query_bundle: Optional[QueryBundle] = None,
    ) -> List[NodeWithScore]:
        if query_bundle is None:
            raise ValueError("Missing query bundle in extra info.")
        if len(nodes) == 0:
            logger.info("empty nodes")
            return []

        query_str = query_bundle.query_str
        contexts = [node.text for node in nodes]

        with self.callback_manager.event(
            CBEventType.RERANKING,
            payload={
                EventPayload.NODES: nodes,
                EventPayload.MODEL_NAME: "bge-m3",
                EventPayload.QUERY_STR: query_bundle.query_str,
                EventPayload.TOP_K: self.top_n,
            },
        ) as event:

            results = self._call_api(query=query_str, texts=contexts)
            logger.info("context rerank")
            logger.info(results)
            if type(results) is not list and results.get("error", None):
                new_nodes = nodes

            else:
                for data in results:
                    index = data["index"]
                    score = data["score"]
                    current_node = nodes[index]

                    current_node.node.metadata["retrieval_rank"] = index + 1
                    current_node.node.metadata["retrieval_score"] = current_node.score
                    current_node.score = score

                new_nodes = sorted(nodes, key=lambda x: -x.score if x.score else 0)[
                    : self.top_n
                ]
                event.on_end(payload={EventPayload.NODES: new_nodes})

        return new_nodes
