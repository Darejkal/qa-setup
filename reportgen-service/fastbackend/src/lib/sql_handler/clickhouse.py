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


class ClickHouseHandler(BaseSQLHandler):

    def __init__(self, connection_string: str):
        self.language = "clickhouse"
        self.connection_string = connection_string

    @functools.cached_property
    def db_name(self, _cursor=None) -> tp.Optional[str]:
        try:
            return _cursor._client.connection.database
        except Exception:
            with self._get_conn() as conn:
                with conn.cursor() as cur:
                    return cur._client.connection.database

    def get_public_dbs(self, _cursor=None) -> tp.List[str]:
        result = [
            item[0]
            for item in self.execute("SHOW DATABASES;")
            if item[0] not in ("information_schema", "INFORMATION_SCHEMA", "system")
        ]
        # print(result)
        return result

    @contextmanager
    def _get_conn(self, **kwargs):
        import clickhouse_driver

        with clickhouse_driver.connect(self.connection_string, **kwargs) as conn:
            yield conn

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
                cleaned_text, dialect="clickhouse", schema=mapping_schema
            )
        except Exception as e:
            logger.warning(str(e))

        with self._get_conn() as conn:
            with conn.cursor() as cur:
                results = ""
                if dynamic:
                    try:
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
                        cleaned_text, Mode(dialect_name="clickhouse")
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
                        """
                        SELECT database, table, name, type
                        FROM system.columns
                        WHERE database = %(table_schema)s AND table=%(table_name)s
                        ORDER BY table, position
                    """,
                        {"table_schema": tschema, "table_name": tname},
                    )
                else:
                    cur.execute(
                        """
                        SELECT database,table, name, type
                        FROM system.columns
                        WHERE table=%(table_name)s
                        ORDER BY table, position
                    """,
                        {"table_name": tname},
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
                        """
                        SELECT name
                        FROM system.tables
                        WHERE database = %(table_schema)s
                        ORDER BY name;
                    """,
                        {"table_schema": db},
                    )
                else:
                    cur.execute(
                        """
                        SELECT name
                        FROM system.tables
                        WHERE database IN   %(table_schema)s
                        ORDER BY name;
                    """,
                        {"table_schema": self.get_public_dbs()},
                    )
                # print("ok")
                # Fetch all results
                tables = cur.fetchall()
                return [item[0] for item in tables]

    def list_table_with_schema(self, table_names: tp.Optional[tp.List[str]] = None):
        with self._get_conn() as conn:
            with conn.cursor() as cur:
                # Query to get the list of tables and their schemas
                where_conditions = []
                params = {}
                if self.db_name:
                    where_conditions.append("database = %(table_schema)s")
                    params["table_schema"] = self.db_name
                else:
                    where_conditions.append("database not in %(table_schema)s")
                    params["table_schema"] = [
                        "information_schema",
                        "INFORMATION_SCHEMA",
                        "system",
                    ]
                if table_names:
                    where_conditions.append("table in %(table_names)s")
                    params["table_names"] = table_names

                if where_conditions:
                    where_clause = "WHERE " + " ".join(where_conditions)
                else:
                    where_clause = ""
                cur.execute(
                    f"""
                    SELECT database, table, name, type
                    FROM system.columns
                    {where_clause}
                    ORDER BY name, position;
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
