from .base import BaseKVStore
import typing as tp
import json
from functools import wraps
from contextlib import contextmanager
from .exception import NoNodeError


class RedisClient(BaseKVStore):
    def __init__(
        self,
        url: str = "redis://[[username]:[password]]@localhost:6379/0",
    ) -> None:
        self.url = url

    @contextmanager
    def _get_client(self):
        import redis

        with redis.Redis.from_url(self.url) as client:
            yield client

    def set_batch(self, node_config: tp.Dict[str, tp.Any]):
        results = []
        with self._get_client() as client:
            with client.pipeline() as pipe:
                for k, v in node_config.items():
                    pipe.set(k, json.dumps(v))
                results = pipe.execute()
        assert len(results) == len(
            list(node_config)
        ), f"{len(results)}!={len(list(node_config))}"
        return all(results)

    def get_batch(self, prefix):
        values = {}
        with self._get_client() as client:
            cursor = 0
            keys = []
            while True:
                cursor, ks = client.scan(cursor=cursor, match="user:*", count=100)
                if ks:
                    keys.extend(ks)
                if cursor == 0:
                    break
            with client.pipeline(transaction=False) as pipe:
                for key in keys:
                    pipe.get(key)
                values = {k: json.loads(v) for k, v in zip(keys, pipe.execute())}
        if not values:
            raise NoNodeError(f"nodes does not existed, prefix {prefix}")
        return values

    def get(self, path: str):
        with self._get_client() as client:
            value = client.get(path)
            if not value:
                raise NoNodeError(f"node does not existed, path {path}")
            return json.loads(value)

    def create(self, path: str, data: tp.Any):
        with self._get_client() as client:
            return client.set(path, json.dumps(data))
