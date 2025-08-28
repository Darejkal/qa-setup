from .base import (
    BaseSQLHandler,
    SQLValidateResult,
    SQLValidateException,
    DatabaseWithSchema,
    DatabaseWithSchemaDict,
    TableSchema,
    ColumnSchema,
    TableWithConstraint,
)
import typing as tp
from sqlfmt.query_formatter import Mode, Query
import functools
from .utils.parsing import (
    qualify_sql_table,
)
from contextlib import contextmanager
from sqlfmt.api import format_string as format_sql_string
import logging
import re
from collections import defaultdict

logger = logging.getLogger(__name__)
import pydantic
import enum
import requests
from .utils.clickhouse_helper import parse_url

DestinationsType = tp.Literal["dp", "dp_ext"]
SupportedSqlLanguage = tp.Literal["clickhouse", "trino"]
DestinationLanguageMap: tp.Dict[DestinationsType, SupportedSqlLanguage] = {
    "dp_ext": "trino",
    "dp": "clickhouse",
}


def _get_dest(connection_string: str):
    for k, _ in DestinationLanguageMap.items():
        if k in connection_string:
            return k
    raise ValueError(connection_string)


class QueryRequest(pydantic.BaseModel):
    query: str


class InhouseCursor:
    def __init__(self, connection_string: str):
        self.connection_string = connection_string
        self.result = []

    def __enter__(self, *args, **kwargs):
        return self

    def __exit__(self, *args, **kwargs):
        pass

    def execute(self, query: str, params: tp.Any = None):
        if params:
            query = query % params
        response = requests.post(
            self.connection_string, json=QueryRequest(query=query).model_dump()
        )
        response.raise_for_status()
        result=response.json()
        try:
            status_code=result.get('status_code',None)
        except Exception:
            status_code=None
        if status_code:
            raise Exception('Connection error. Cannot reach server,')
        self.result.append(response.json())
        # return response.json()
    def fetchall(self):
        r = self.result
        self.result = []
        return r


class InhouseConnector:
    def __init__(self, connection_string: str):
        self.connection_string = connection_string

    def cursor(self):
        return InhouseCursor(connection_string=self.connection_string)

    def __enter__(self):
        return self

    def __exit__(self):
        pass


class InhouseQueryAPIHandler(BaseSQLHandler):

    def __init__(self, connection_string: str):
        self.connection_string = connection_string
        self._db_name = _get_dest(connection_string)

    @property
    def language(self):
        return DestinationLanguageMap[self.db_name]

    @property
    def db_name(self, _cursor=None) -> tp.Optional[str]:
        return self._db_name

    @contextmanager
    def _get_conn(self, **kwargs):
        if self.language == "trino":
            yield InhouseConnector(self.connection_string)
        else:
            import clickhouse_connect

            used_keywords = (
                "user",
                "compression",
                "password",
                "database",
                "port",
                "secure",
                "connect_timeout",
                "send_receive_timeout",
                "sync_request_timeout",
            )
            host, params = parse_url(self.connection_string)
            used_params = {}
            for k in used_keywords:
                if t_value := params.get(k):
                    used_params[k] = t_value
            username = used_params.pop("user", None)
            interface = "https" if self.connection_string.startswith("https") else None
            client = clickhouse_connect.get_client(
                host=host,
                username=username,
                interface=interface,
                **used_params,
            )
            try:
                yield client
            finally:
                client.close()
    def get_public_dbs(self, _cursor=None) -> tp.List[str]:
        if self.language == "trino":
            catalogs = [row[0] for row in self.execute("SHOW CATALOGS")]

            result = []

            for catalog in catalogs:
                try:
                    with self._get_conn() as conn:
                        with conn.cursor() as cursor:
                            cursor.execute(f"SHOW SCHEMAS FROM {catalog}")
                            schemas = [row[0] for row in cursor.fetchall()]

                            # Filter out internal schemas
                            public_schemas = [
                                f"{catalog}.{schema}"
                                for schema in schemas
                                if schema.lower() not in ("information_schema", "system", "sys")
                            ]
                            result.extend(public_schemas)
                except Exception as e:
                    print(f"Failed to get schemas for catalog '{catalog}': {e}")
            return result

        elif self.language == "clickhouse":
            # original clickhouse logic
            catalogs = [row[0] for row in self.execute("SHOW CATALOGS")]
            result = []

            for catalog in catalogs:
                try:
                    with self._get_conn() as conn:
                        with conn.cursor() as cursor:
                            cursor.execute(f"SHOW SCHEMAS FROM {catalog}")
                            schemas = [row[0] for row in cursor.fetchall()]
                            public_schemas = [
                                f"{catalog}.{schema}"
                                for schema in schemas
                                if schema.lower() not in ("information_schema", "system")
                            ]
                            result.extend(public_schemas)
                except Exception as e:
                    print(f"Failed to get schemas for catalog '{catalog}': {e}")
            return result

        else:
            # TODO: Add support for other engines
            return []
    def sql_validate(
        self, text: str, output_style="markdown", linted=True, dynamic=True
    ):
        cleaned_text: str = text.strip()
        if "```" in cleaned_text:
            cleaned_text = cleaned_text.replace("```sql", "")
            cleaned_text = cleaned_text.replace("```", "")
            cleaned_text = cleaned_text.strip()
            cleaned_text = format_sql_string(cleaned_text, Mode())
        mapping_schema = self.list_table_with_schema().get_sqlglot_mapping_schema()
        try:
            cleaned_text = qualify_sql_table(
                cleaned_text, dialect=self.language, schema=mapping_schema
            )
        except Exception as e:
            logger.warning(str(e))

        with self._get_conn() as conn:
            with conn.cursor() as cur:
                results = ""
                if dynamic:
                    try:
                        if self.language=="trino":
                            cur.execute(f"EXPLAIN {cleaned_text}")
                            results = cur.fetchall()
                        else:
                            cur.execute(f"EXPLAIN QUERY TREE {cleaned_text}")
                            results = cur.fetchall()
                    except Exception as e:
                        err_text = str(e)
                        err_text = re.sub(
                            r"Stack trace.*", "", err_text, flags=re.DOTALL
                        ).strip()
                        raise SQLValidateException(
                            f"Tested the query against EXPLAIN. Exception occurred: {err_text}"
                        )
                output = cleaned_text
                if linted:
                    output = format_sql_string(
                        cleaned_text, Mode(dialect_name=self.language)
                    )
                cleaned_text = "SET final = 1;\n" + cleaned_text
                if output_style == "markdown":
                    output = "```sql\n" + output + "```"
                return SQLValidateResult(
                    output=output,
                    planning_result=str(results),
                    output_style=output_style,
                )

    def get_schema(self, table_name: str) -> tp.Dict[str, tp.List]:
        "Get detailed information on a SQL table"
        with self._get_conn() as conn:
            with conn.cursor() as cur:
                if "." in table_name:
                    arr = table_name.rsplit(".", 1)
                    tschema, tname = arr[0], arr[1]
                else:
                    tname = table_name
                    tschema = self.db_name
                if tschema:
                    cur.execute(
                        f"""
                        SELECT table_schema AS database,
                            table_name AS table,
                            column_name AS name,
                            data_type AS type
                        FROM information_schema.columns
                        WHERE table_schema = '{tschema}'
                        AND table_name = '{tname}'
                        ORDER BY table_name, ordinal_position;
                    """,
                    )
                else:
                    cur.execute(
                        f"""
                            SELECT table_schema AS database,
                                table_name AS table,
                                column_name AS name,
                                data_type AS type
                            FROM information_schema.columns
                            AND table_name = '{tname}'
                            ORDER BY table_name, ordinal_position;
                        """,
                    )

                results = cur.fetchall()
                tables: tp.Dict[str, tp.List] = {}
                for table_schema, table_name, column_name, data_type in results:
                    tab = ".".join([table_schema, table_name])
                    if tab not in tables:
                        tables[tab] = []
                    tables[tab].append(
                        {
                            "column_name": column_name,
                            "data_type": data_type,
                        }
                    )
        return tables

    def get_constraint(self, table_name: str) -> tp.Dict[str, tp.List]:
        logger.warning("get_constraint is not implemented for clickhouse")
        return {table_name: []}

    def list_table(self, db: tp.Optional[str] = None):
        "Get the list of available tables"
        if not db:
            db = self.db_name
        with self._get_conn() as conn:
            with conn.cursor() as cur:
                # Query to get the list of tables and their schemas
                if db:
                    cur.execute(
                        f"""
                        SELECT name
                        FROM system.tables
                        WHERE database = {db}
                        ORDER BY name;
                    """,
                    )
                else:
                    cur.execute(
                        f"""
                        SELECT name
                        FROM system.tables
                        WHERE database IN  {self.get_public_dbs()}
                        ORDER BY name;
                    """,
                    )
                # print("ok")
                # Fetch all results
                tables = cur.fetchall()
                return [item[0] for item in tables]

    def list_table_with_schema(self, table_names: tp.Optional[tp.List[str]] = None):
        with self._get_conn() as conn:
            with conn.cursor() as cur:
                # Query to get the list of tables and their schemas
                if self.language == "trino":
                    where_conditions = []
                    params = {}

                    if self.db_name:
                        where_conditions.append("table_schema = %(table_schema)s")
                        params["table_schema"] = self.db_name
                    else:
                        where_conditions.append("table_schema NOT IN %(excluded_schemas)s")
                        params["excluded_schemas"] = (
                            "information_schema", "INFORMATION_SCHEMA", "sys", "system"
                        )

                    if table_names:
                        where_conditions.append("table_name IN %(table_names)s")
                        params["table_names"] = tuple(table_names)

                    where_clause = "WHERE " + " AND ".join(where_conditions) if where_conditions else ""

                    cur.execute(
                        f"""
                        SELECT table_schema AS database,
                            table_name AS table,
                            column_name AS name,
                            data_type AS type
                        FROM information_schema.columns
                        {where_clause}
                        ORDER BY table_name, ordinal_position;
                        """,
                        params,
                    )

                else:  # ClickHouse
                    where_conditions = []
                    params = {}

                    if self.db_name:
                        where_conditions.append("database = %(table_schema)s")
                        params["table_schema"] = self.db_name
                    else:
                        where_conditions.append("database NOT IN %(excluded_schemas)s")
                        params["excluded_schemas"] = (
                            "information_schema", "INFORMATION_SCHEMA", "system"
                        )

                    if table_names:
                        where_conditions.append("table IN %(table_names)s")
                        params["table_names"] = tuple(table_names)

                    where_clause = "WHERE " + " AND ".join(where_conditions) if where_conditions else ""

                    cur.execute(
                        f"""
                        SELECT database,
                            table,
                            name,
                            type
                        FROM system.columns
                        {where_clause}
                        ORDER BY table, position;
                        """,
                        params,
                    )


                results = cur.fetchall()
                databases: tp.Dict[str, tp.Dict[str, tp.List]] = defaultdict(
                    lambda: defaultdict(list)
                )
                for (
                    database,
                    table_name,
                    column_name,
                    data_type,
                ) in results:
                    databases[database][table_name].append(
                        {
                            "column_name": column_name,
                            "data_type": data_type,
                        }
                    )
                return DatabaseWithSchemaDict(
                    {
                        db: DatabaseWithSchema(
                            database=db,
                            tables={
                                tb: TableSchema(
                                    table_name=tb,
                                    columns={
                                        col["column_name"]: ColumnSchema(**col)
                                        for col in cols
                                    },
                                )
                                for tb, cols in table_dict.items()
                            },
                        )
                        for db, table_dict in databases.items()
                    }
                )

    def list_table_with_constraint(self, table_names: tp.Optional[tp.List[str]] = None):
        logger.warning("list_table_with_constraint is not supported with ClickHouse")
        return TableWithConstraint.model_validate({})

    def execute_sql_file(self, sql_file: str):
        with self._get_conn() as conn:
            with conn.cursor() as cursor:
                with open(sql_file, "r") as file:
                    s: str = file.read()
                sql_scripts = s.split(";")
                try:
                    for item in sql_scripts:
                        if item.strip():
                            cursor.execute(item)
                    logger.info("SQL script executed successfully.")
                except Exception as e:
                    logger.error(f"An error occurred: {e}")
                    raise
                result = cursor.fetchall()
        return result

    def execute(self, sql: str, params: tp.Any = None):
        with self._get_conn() as conn:
            with conn.cursor() as cursor:
                cursor.execute(sql, params)
                result = cursor.fetchall()
        return result


if __name__ == "__main__":
    print(
        InhouseQueryAPIHandler(
            "http://0.0.0.0:30001/execute/?destination=dp_ext",
        ).execute("select * from iceberg.staging.mg_analysis limit 10")
    )
    print(
        InhouseQueryAPIHandler(
            "http://0.0.0.0:30001/execute/?destination=dp_ext",
        ).list_table_with_schema()
    )
    print(
        InhouseQueryAPIHandler(
            "http://0.0.0.0:30001/execute/?destination=dp_ext",
        ).list_table_with_constraint()
    )
    print(
        InhouseQueryAPIHandler(
            "http://0.0.0.0:30001/execute/?destination=dp_ext",
        ).list_table()
    )