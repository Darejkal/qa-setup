from llama_index.core.vector_stores.types import BasePydanticVectorStore


def get_vector_store(vector_store: str = "weaviate") -> type[BasePydanticVectorStore]:
    if vector_store == "weaviate":
        from .customweaviatevectorstore.base import CustomWeaviateVectorStore

        return CustomWeaviateVectorStore
