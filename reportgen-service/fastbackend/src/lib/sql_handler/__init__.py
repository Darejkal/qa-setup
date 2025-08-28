from .base import *
import typing as tp


def _deprecated_sql_handler(conn_info: str):
    if "postgresql" in conn_info:
        raise NotImplementedError()
        # from .postgres import PostgresHandler

        # return PostgresHandler(conn_info)
    if "clickhouse" in conn_info:
        from .clickhouse import ClickHouseHandler

        return ClickHouseHandler(conn_info)

    if "http" in conn_info:
        try:
            from .inhouse import InhouseQueryAPIHandler

            return InhouseQueryAPIHandler(conn_info)
        except Exception:
            # Default to duckdb
            pass
    from .duckdb import DuckDBHandler

    return DuckDBHandler(conn_info)


def get_sql_handler_class(provider: str) -> type[BaseSQLHandler]:
    # TODO: test importlib, hardcoded for now
    if provider == "clickhouse":
        from .clickhouse import ClickHouseHandler

        return ClickHouseHandler
    if provider == "clickhouse_http":
        from .clickhouse_http import ClickHouseHTTPHandler

        return ClickHouseHTTPHandler
    if provider == "duckdb":
        from .duckdb import DuckDBHandler

        return DuckDBHandler
    if provider == "inhouse":
        from .inhousev2 import InhouseQueryAPIHandlerV2

        return InhouseQueryAPIHandlerV2
    return None


def list_supported_providers():
    # TODO: test importlib, hardcoded for now
    return ["clickhouse", "clickhouse_http", "duckdb"]


def sql_handler_factory(
    conn_info: str, provider: tp.Optional[str] = None
) -> BaseSQLHandler:
    if not provider:
        return _deprecated_sql_handler(conn_info=conn_info)
    return get_sql_handler_class(provider=provider)(conn_info=conn_info)
