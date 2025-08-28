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


class DuckDBHandler(BaseSQLHandler):

    def __init__(self, connection_string: str = None, conn: tp.Any = None):
        self.language = "duckdb"
        self.connection_string = connection_string
        self.conn = conn

    @classmethod
    def from_connection(cls, conn: tp.Any):
        import duckdb

        duckdb.connect
        assert conn.__class__ == duckdb.DuckDBPyConnection
        return cls(conn=conn)

    @functools.cached_property
    def db_name(self, _cursor=None) -> tp.Optional[str]:
        if _cursor:
            return _cursor.execute("SELECT current_catalog()").fetchall()[0][0]
        with self._get_conn() as conn:
            with conn.cursor() as cur:
                return cur.execute("SELECT current_catalog()").fetchall()[0][0]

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
        if self.conn:
            yield self.conn
        else:
            import duckdb

            with duckdb.connect(self.connection_string, **kwargs) as conn:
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
                cleaned_text, dialect="duckdb", schema=mapping_schema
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
                errors = []

                output = cleaned_text
                if linted:
                    output = format_sql_string(
                        cleaned_text, Mode(dialect_name="polyglot")
                    )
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
                        SELECT table_catalog,table_name, column_name, data_type
                        FROM system.columns
                        WHERE database = $table_catalog AND table=$table_name
                        ORDER BY table, position
                    """,
                        {"table_catalog": tschema, "table_name": tname},
                    )
                else:
                    cur.execute(
                        """
                        SELECT table_catalog,table_name, column_name, data_type
                        FROM system.columns
                        WHERE table_name=$table_name
                        ORDER BY table, position
                    """,
                        {"table_name": tname},
                    )
                results = cur.fetchall()
                tables: tp.Dict[str, tp.List] = {}
                for table_catalog, table_name, column_name, data_type in results:
                    tab = ".".join([table_catalog, table_name])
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
        with self._get_conn() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    SELECT tc.constraint_name,tc.table_name,tc.constraint_type,c.column_name, c.table_catalog
                    FROM information_schema.table_constraints as tc
                    JOIN information_schema.constraint_column_usage AS ccu USING (constraint_schema, constraint_name)
                    JOIN information_schema.columns AS c ON c.table_catalog = tc.constraint_schema AND tc.table_name = c.table_name AND ccu.column_name = c.column_name
                    WHERE c.table_name=$table_name
                """,
                    ({"table_name": table_name},),
                )
                constraints_by_tables: tp.Dict[str, tp.List] = {}
                results = cur.fetchall()
                _cols = [
                    "constraint_name",
                    "table_name",
                    "constraint_type",
                    "column_name",
                ]
                for item in results:
                    a = {}
                    for k, v in zip(_cols, item):
                        a[k] = v
                    tbn = a.pop("table_name")
                    if not constraints_by_tables.get(tbn):
                        constraints_by_tables[tbn] = []
                    constraints_by_tables[tbn].append(a)
        return constraints_by_tables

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
                        SELECT table_name
                        FROM information_schema.tables
                        WHERE table_catalog = $table_catalog
                        ORDER BY table_name;
                    """,
                        {"table_catalog": db},
                    )
                else:
                    cur.execute(
                        """
                        SELECT table_name
                        FROM information_schema.tables
                        WHERE table_catalog  IN   $table_catalog
                        ORDER BY table_name;
                    """,
                        {"table_catalog": self.get_public_dbs()},
                    )
                tables = cur.fetchall()
                return [item[0] for item in tables]

    def list_table_with_schema(self, table_names: tp.Optional[tp.List[str]] = None):
        with self._get_conn() as conn:
            with conn.cursor() as cur:
                # Query to get the list of tables and their schemas
                where_conditions = []
                params = {}
                if self.db_name:
                    where_conditions.append("table_catalog = $table_catalog")
                    params["table_catalog"] = self.db_name
                else:
                    where_conditions.append("table_catalog not in $table_catalog")
                    params["table_catalog"] = [
                        "information_schema",
                        "INFORMATION_SCHEMA",
                        "system",
                    ]
                if table_names:
                    where_conditions.append("table_name in $table_names")
                    params["table_names"] = table_names

                if where_conditions:
                    where_clause = "WHERE " + " ".join(where_conditions)
                else:
                    where_clause = ""
                cur.execute(
                    f"""
                    SELECT table_catalog, table_name, column_name, data_type
                    FROM information_schema.columns
                    {where_clause}
                    ORDER BY table_name;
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
        logger.warning("Not yet implemented for duckdb")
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
