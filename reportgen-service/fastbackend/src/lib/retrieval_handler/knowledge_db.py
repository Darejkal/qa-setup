from llama_index.core import VectorStoreIndex, StorageContext
from llama_index.core.base.embeddings.base import (
    BaseEmbedding,
)
from .vector_store import get_vector_store
import typing as tp
from llama_index.core import Document as LLamaDocument
from llama_index.core.indices.base import run_transformations
from pydantic import BaseModel, model_validator
from .retriever import RRFRetriever

URL_WEAVIATE = "http://weaviate:9089"
INDEX_NAME = "Wikipedia"
from hashlib import md5


def hash_string(text: str, prefix: str = ""):
    return str(prefix) + md5(str(text).encode()).hexdigest()


class InsertResponse(BaseModel):
    ids: tp.List[str]


class IngestDoc(BaseModel):
    text: str
    metadata: tp.Dict = {}
    @model_validator(mode="before")
    @classmethod
    def pre_process(cls, data: tp.Union[tp.Dict,str]) -> tp.Dict:
        if isinstance(data, str):
            return {"text":data}
        return data


def bulk_insert(
    vector_store_index: VectorStoreIndex,
    documents: tp.List[LLamaDocument],
    **insert_kwargs: tp.Any
) -> None:
    """Bulk insert documents"""
    with vector_store_index._callback_manager.as_trace("insert"):
        nodes = run_transformations(
            documents,
            vector_store_index._transformations,
            show_progress=vector_store_index._show_progress,
        )
        vector_store_index.insert_nodes(nodes, **insert_kwargs)
        for document in documents:
            vector_store_index.docstore.set_document_hash(
                document.get_doc_id(), document.hash
            )


class KnowledgeDb:
    def __init__(
        self,
        vector_store_url=URL_WEAVIATE,
        index_name=INDEX_NAME,
        vector_store="weaviate",
        embed_model: BaseEmbedding = None,
        included_embed_metadata_keys: tp.List[str] = [],
        included_llm_metadata_keys: tp.List[str] = [],
        space_id="None",
    ):
        self.insert_batch_size = 1000
        self.vector_store = get_vector_store(vector_store)(
            url=vector_store_url, index_name=index_name, tenant=space_id
        )
        self.storage_context = StorageContext.from_defaults(
            vector_store=self.vector_store
        )
        if embed_model is None:
            raise Exception("Embed model must be provided")
        self.embed_model = embed_model
        self.index = VectorStoreIndex.from_vector_store(
            vector_store=self.vector_store,
            embed_model=self.embed_model,
        )
        self.included_embed_metadata_keys = included_embed_metadata_keys
        self.included_llm_metadata_keys = included_llm_metadata_keys

    def ingest_chunk(
        self,
        documents: tp.Union[tp.List[tp.Dict],tp.List[str],str],
    ) -> InsertResponse:
        if not documents:
            return InsertResponse(ids=[])
        if isinstance(documents,str):
            documents=[documents]
        _docs: tp.List[IngestDoc] = [IngestDoc.model_validate(d) for d in documents]
        exclude_list = set(_docs[0].metadata.keys())
        excluded_embed_metadata_keys = list(
            exclude_list - set(self.included_embed_metadata_keys)
        )
        excluded_llm_metadata_keys = list(
            exclude_list - set(self.included_llm_metadata_keys)
        )
        docs = [
            LLamaDocument(
                _id=hash_string(item.text),
                text=item.text,
                metadata=item.metadata,
                excluded_embed_metadata_keys=excluded_embed_metadata_keys,
                excluded_llm_metadata_keys=excluded_llm_metadata_keys,
            )
            for item in _docs
        ]
        result = bulk_insert(vector_store_index=self.index, documents=docs)
        return InsertResponse(ids=[item.doc_id for item in docs])

    def delete_chunk(self, id: tp.Union[tp.List[str], str]):
        if isinstance(id, str):
            id = [id]
        self.index.delete_nodes(id)
        return InsertResponse(ids=id)

    def hybrid_retrieve(
        self,
        query,
        retriever_top_k=5,
    ):
        retriever = RRFRetriever(self.index, retriever_top_k=retriever_top_k)
        result = retriever.retrieve(str(query))
        return result
