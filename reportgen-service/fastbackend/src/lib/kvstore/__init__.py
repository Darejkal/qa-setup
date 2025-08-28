from .RedisClient import RedisClient
from .ZookeeperClient import ZookeeperClient
def kvstore_client_factory(connection_string):
    if "redis" in connection_string:
        return RedisClient(connection_string)
    else:
        return ZookeeperClient(connection_string)