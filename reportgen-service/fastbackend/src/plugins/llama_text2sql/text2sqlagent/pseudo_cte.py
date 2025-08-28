import networkx as nx
import pickle
from pydantic import BaseModel, field_validator, model_validator
import typing as tp
from thefuzz import process
from . import weaviate_handler as code_retrieval_handler
import unicodedata
import os
from functools import wraps
import abc
from typing_extensions import Self
from unidecode import unidecode
import re


class CTENode(BaseModel):
    query: str
    code: str
    metadata: tp.Dict[str, tp.Any] = {}
    _name: str = ""

    @property
    def name(self):
        return self._name

    @model_validator(mode="after")
    def transform(self) -> Self:
        allowed_hyphen = re.sub(r"[^\w\s-]", "", unidecode(self.query).lower())
        self._name = re.sub(r"[-\s]+", "-", allowed_hyphen).strip("-_")
        return self


class EmbededCTENode(CTENode):
    id: str


class IdentifierSearchResponse(BaseModel):
    neighbors: tp.Dict[str, int]


class BaseCTEGraph(abc.ABC):
    @abc.abstractmethod
    def __init__(self, path: str, space_id: str = "None"):
        raise NotImplementedError

    @abc.abstractmethod
    def search_graph(
        self, query: str, limit=1, cutoff=2
    ) -> tp.List[IdentifierSearchResponse]:
        raise NotImplementedError

    @abc.abstractmethod
    def get_node_attribute(self, node: str) -> EmbededCTENode:
        raise NotImplementedError

    @abc.abstractmethod
    def upsert_nodes(self, nodes: tp.List[CTENode]) -> tp.List[EmbededCTENode]:
        raise NotImplementedError


DEFAULT_LOCAL_GRAPH_PATH = os.path.join(os.path.dirname(__file__), "ctegraph.pickle")


def _local_graph_modification(func):
    @wraps(func)
    def _decorator(self: LocalCTEGraph, *args, **kwargs):
        result = func(*args, **kwargs)
        with open(DEFAULT_LOCAL_GRAPH_PATH, "w+") as fi:
            pickle.dump(self.graph, fi)
        return result

    return _decorator


# TODO: space_id
# TODO: lock
class LocalCTEGraph(BaseCTEGraph):

    def __init__(self, path: str = DEFAULT_LOCAL_GRAPH_PATH, space_id: str = "None"):
        if os.path.exists(DEFAULT_LOCAL_GRAPH_PATH):
            with open(DEFAULT_LOCAL_GRAPH_PATH, "r") as fi:
                self.graph: nx.Graph = pickle.load(fi)
        else:
            self.graph: nx.Graph = nx.Graph()
        self.space_id = space_id
        assert space_id == "None"

    def search_graph(self, query: str, limit=1, cutoff=2):
        results = process.extract(query, list(self.graph.nodes), limit=limit)
        targets = [item[0] for item in results]
        response = [
            IdentifierSearchResponse(
                neighbors=nx.single_source_shortest_path_length(
                    self.graph, item, cutoff=cutoff
                )
            )
            for item in targets
        ]
        return response

    def get_node_attribute(self, node: str):
        return EmbededCTENode.model_validate(self.graph.nodes[node]["node"])

    @_local_graph_modification
    def upsert_nodes(self, nodes: tp.List[CTENode]):
        ids_to_delete = [
            self.get_node_attribute(node.name).id
            for node in nodes
            if self.graph.has_node(node.name)
        ]
        if ids_to_delete:
            try:
                code_retrieval_handler.delete_chunk(
                    ids_to_delete, space_id=self.space_id
                )
            except Exception:
                pass
        resps = code_retrieval_handler.ingest_chunk(
            documents=[
                {"text": node.query, "metadata": {"code": node.code}} for node in nodes
            ],
            space_id=self.space_id,
        )
        embed_nodes = [
            EmbededCTENode(**node.model_dump(), id=id) for node, id in zip(nodes, resps)
        ]
        self.graph.add_nodes_from(
            nodes_for_adding=[node.name for node in embed_nodes],
            node=embed_nodes,
        )
        return embed_nodes


from .sql_connector.handler.utils.cte_manipulation import (
    sqlglot_parse,
    get_table_identifiers,
    inject_ctes,
)


# TODO: Testing
class PseudoCTEInjection:
    def __init__(self, ctes: tp.List[CTENode], dialect: str = "clickhouse"):
        self.dialect: str = dialect
        self.cte_dict: tp.Dict[str, CTENode] = {node.name: node for node in ctes}

    def inject(self, code: str):
        results = []
        available_ctes = self.list_identifiers()
        for item in sqlglot_parse(code, dialect=self.dialect):
            used_tables = get_table_identifiers(item)
            to_inject = used_tables - available_ctes
            if to_inject:
                inject_ctes(item, [self.cte_dict[node_name] for node_name in to_inject])
            results.append(item.sql() + ";")
        return "\n".join(results)

    def uninject(self):
        raise NotImplementedError()

    def list_identifiers(self):
        return set(self.cte_dict.keys())
