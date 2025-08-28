import gevent
import typing as tp
import json
import logging
from fastapi.exceptions import HTTPException
from functools import wraps
from contextlib import contextmanager
from urllib.parse import urlparse
from .base import BaseKVStore
from .exception import NoNodeError

logger = logging.getLogger(__name__)


def _convert_exceptions(func):
    from kazoo.exceptions import NoNodeError as KazooNoNodeError

    @wraps(func)
    def _func(*args, **kwargs):
        try:
            return func(*args, **kwargs)
        except KazooNoNodeError as e:
            raise NoNodeError(str(e))

    return _func


class ZookeeperClient(BaseKVStore):
    def __init__(
        self,
        url: str = "http://localhost:2181",
        verbose=True,
        retry_policy=None,
    ) -> None:
        hp = urlparse(url)
        if not hp.hostname:
            self.host = url
        else:
            self.host = hp.hostname
            if hp.port:
                self.host += ":" + str(hp.port)
        self.verbose = verbose
        if not retry_policy:
            from kazoo.retry import KazooRetry

            retry_policy = KazooRetry(
                max_tries=3, delay=0.1, backoff=2, max_delay=5, sleep_func=gevent.sleep
            )
        self.retry_policy = retry_policy

    def _listen_kazoo(self, state):
        if state == "LOST":
            logger.info("Session lost, trying to reconnect...")
        elif state == "SUSPENDED":
            logger.info("Connection suspended...")
        elif state == "CONNECTED":
            logger.info("Reconnected to Zookeeper.")

    @contextmanager
    def _get_kazoo_client(self):
        from kazoo.handlers.gevent import SequentialGeventHandler
        from kazoo.client import KazooClient

        zk = KazooClient(
            hosts=self.host,
            handler=SequentialGeventHandler(),
            connection_retry=self.retry_policy,
            timeout=10,
        )
        if self.verbose:
            zk.add_listener(self._listen_kazoo)
        zk.start()
        try:
            yield zk
        finally:
            zk.stop()
            zk.close()

    def _data_to_bytes(self, data: tp.Any):
        return json.dumps({"data": data}).encode()

    def _bytes_to_data(self, data: bytes):
        return json.loads(data.decode()).get("data")

    @_convert_exceptions
    def create(self, path: str, data: tp.Any):
        from kazoo.exceptions import NodeExistsError

        with self._get_kazoo_client() as zk:
            try:
                zk.retry(zk.create, path, self._data_to_bytes(data), makepath=True)
            except NodeExistsError:
                zk.retry(zk.set, path, self._data_to_bytes(data))

    @_convert_exceptions
    def set_batch(self, node_config: tp.Dict[str, tp.Any]):
        with self._get_kazoo_client() as zk:
            # Retrying for a few times as a workaround
            # https://github.com/python-zk/kazoo/issues/757
            trials = 5
            while True:
                try:
                    trials -= 1
                    transaction = zk.transaction()
                    for k, v in node_config.items():
                        logger.warning(f"{k}, {v}")
                        transaction.set_data(k, self._data_to_bytes(v))
                    return str(zk.retry(transaction.commit))
                except ValueError as e:
                    import traceback

                    logger.warning(traceback.format_exc())
                    if trials <= 0:
                        raise HTTPException(status_code=503, detail="ZOOKEEPER_ERROR")

    @_convert_exceptions
    def get(self, path: str):
        with self._get_kazoo_client() as zk:
            data, _ = zk.retry(zk.get, path)
            if not data:
                logger.warning("-" * 20)
                logger.warning(f"{path}, {data}")
                logger.warning("-" * 20)
                return None
            data = self._bytes_to_data(data)
            logger.warning(f"{path}, {data}")
            return data

    @_convert_exceptions
    def get_batch(self, prefix):
        with self._get_kazoo_client() as zk:
            data, _ = zk.retry(zk.get_children, prefix, include_data=True)
            if not data:
                return {}
            data_dict = {}
            for path, value in data:
                data_dict[path] = self._bytes_to_data(value)
            logger.warning(f"{data_dict}")
            return data_dict


if __name__ == "__main__":
    print(ZookeeperClient("http://localhost:2181").host)
    print(ZookeeperClient().host)
