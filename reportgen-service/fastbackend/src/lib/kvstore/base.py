from abc import ABC
import typing as tp
class BaseKVStore(ABC):
    def set_batch(self, node_config: tp.Dict[str, tp.Any]):
        raise NotImplementedError
    def get_batch(self, prefix):
        raise NotImplementedError
    def get(self, path: str):
        raise NotImplementedError
    def create(self, path: str, data: tp.Any):
        raise NotImplementedError
