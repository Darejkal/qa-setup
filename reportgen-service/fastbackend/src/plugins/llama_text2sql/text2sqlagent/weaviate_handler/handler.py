import typing as tp
import os
from llama_index.embeddings.openai import OpenAIEmbedding
from llama_index.embeddings.text_embeddings_inference import TextEmbeddingsInference
from lib.retrieval_handler.knowledge_db import KnowledgeDb
import logging
from lib.retrieval_handler.knowledge_db import KnowledgeDb
from lib.retrieval_handler.retriever import RRFRetriever

logger = logging.getLogger(__name__)

URL_WEAVIATE = os.environ["WEAVIATE_URL"]
USER_COLLECTION_WEAVIATE = os.environ["WEAVIATE_USER_COLLECTION"]
EMBEDDING_MODEL = os.environ["EMBEDDINGS_MODEL"]
EMBEDDING_MODEL_PROVIDER = os.environ.get("EMBEDDINGS_PROVIDER")
EMBEDDING_MODEL_BASE_URL = os.environ.get("EMBEDDINGS_BASE_URL")
LLM_API_KEY = os.environ.get("OPENAI_API_KEY", "").strip()

if EMBEDDING_MODEL_PROVIDER == "openai":
    embed_model = OpenAIEmbedding(
        api_base=EMBEDDING_MODEL_BASE_URL,
        api_key=LLM_API_KEY,
        model_name=EMBEDDING_MODEL,
    )
else:
    if not EMBEDDING_MODEL_PROVIDER == "tei":
        logger.warning("No valid provider for embedding specified, fallback to tei.")
    embed_model = TextEmbeddingsInference(
        model_name=EMBEDDING_MODEL,
        base_url=EMBEDDING_MODEL_BASE_URL,
    )


def get_index(space_id: str):
    return KnowledgeDb(
        vector_store_url=URL_WEAVIATE,
        index_name=USER_COLLECTION_WEAVIATE,
        space_id=space_id,
        embed_model=embed_model,
    ).index


def ingest_chunk(
    documents: tp.Union[tp.List[tp.Dict],tp.List[str],str],
    space_id: str = "None",
    included_embed_metadata_keys: tp.List[str] = [],
    included_llm_metadata_keys: tp.List[str] = [],
):
    return KnowledgeDb(
        vector_store_url=URL_WEAVIATE,
        index_name=USER_COLLECTION_WEAVIATE,
        space_id=space_id,
        embed_model=embed_model,
        included_embed_metadata_keys=included_embed_metadata_keys,
        included_llm_metadata_keys=included_llm_metadata_keys,
    ).ingest_chunk(documents)


def delete_chunk(id: tp.Union[tp.List[str], str], space_id: tp.Optional[str] = "None"):
    return KnowledgeDb(
        vector_store_url=URL_WEAVIATE,
        index_name=USER_COLLECTION_WEAVIATE,
        space_id=space_id,
        embed_model=embed_model,
    ).delete_chunk(id=id)


def retrieve_chunk(query: str, space_id: str = "None", retriever_top_k=10):
    return KnowledgeDb(
        vector_store_url=URL_WEAVIATE,
        index_name=USER_COLLECTION_WEAVIATE,
        space_id=space_id,
        embed_model=embed_model,
    ).hybrid_retrieve(query=query, retriever_top_k=retriever_top_k)
