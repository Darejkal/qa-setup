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
logging.basicConfig(level="DEBUG")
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
from dataclasses import dataclass
@dataclass
class SimpleTableInfo:
    table_schema:str
    table_name:str
    column_name:str
    data_type:str

def _get_dest(connection_string: str):
    for k, _ in DestinationLanguageMap.items():
        if k in connection_string:
            return k
    return None
    # raise ValueError(connection_string)


class QueryRequest(pydantic.BaseModel):
    query: str
    

class InhouseCursorV2:
    def __init__(self, connection_string: str, request_body={}):
        self.connection_string = connection_string
        self.request_body=request_body
        self.result = []

    def __enter__(self, *args, **kwargs):
        return self

    def __exit__(self, *args, **kwargs):
        pass

    def execute(self, query: str, params: tp.Any = None):
        if params:
            query = query % params
        print(query)
        response = requests.post(
            self.connection_string, json={
                **QueryRequest(query=query).model_dump(),
                **self.request_body
            }
        )
        response.raise_for_status()
        result=response.json()
        try:
            status_code=result.get('status_code',None)
        except Exception:
            status_code=None
        if status_code>399:
            raise Exception(result.get('status_message','Connection error. Cannot reach server,'))
        self.result.append(response.json().get('data',[]))
        print(response.json())
        # return response.json()
    def fetchall(self):
        r = self.result
        self.result = []
        return r


class InhouseConnectorV2:
    def __init__(self, connection_string: str,request_body={}):
        self.connection_string = connection_string
        self.request_body=request_body

    def cursor(self):
        return InhouseCursorV2(connection_string=self.connection_string, request_body=self.request_body)

    def __enter__(self):
        return self

    def __exit__(self):
        pass


class InhouseQueryAPIHandlerV2(BaseSQLHandler):

    def __init__(self, connection_string: str, username:str):
        self.connection_string = connection_string
        self.request_body={
            "username":username
        }
        self._db_name = _get_dest(connection_string)

    @property
    def language(self):
        # Must use _db_name
        return DestinationLanguageMap.get(self._db_name,"trino")

    @property
    def db_name(self, _cursor=None) -> tp.Optional[str]:
        return self._db_name

    @contextmanager
    def _get_conn(self, **kwargs):
        yield InhouseConnectorV2(
            connection_string=self.connection_string,
            request_body=self.request_body
        )
    def get_public_dbs(self, _cursor=None) -> tp.List[str]:
        if self.language == "trino":
            # catalogs = [r.get('Catalog') for row in self.execute("SHOW CATALOGS") for r in row]
            catalogs = ['polaris']

            result = []

            for catalog in catalogs:
                try:
                    with self._get_conn() as conn:
                        with conn.cursor() as cursor:
                            cursor.execute(f"SHOW SCHEMAS FROM {catalog}")
                            schemas = [r.get('Schema') for row in cursor.fetchall() for r in row if r.get('Schema')]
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
                # cleaned_text = "SET final = 1;\n" + cleaned_text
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
        """
        List tables using Trino's SHOW TABLES [FROM schema] command.
        If `db` (schema) is not specified, uses self.db_name.
        """
        schema = db or self.db_name
        if not schema:
            raise ValueError("No schema specified and self.db_name is not set.")

        with self._get_conn() as conn:
            with conn.cursor() as cur:
                try:
                    cur.execute(f"SHOW TABLES FROM {schema}")
                    tables = [row[0] for row in cur.fetchall()]
                    return tables
                except Exception as e:
                    raise RuntimeError(f"Failed to list tables from schema '{schema}': {e}")

    def list_table(self, db: tp.Optional[str] = None):
        "Get the list of available tables"
        if not db:
            db = self.db_name
            # Query to get the list of tables and their schemas
            if db:
                dbs=[db]
            else:
                dbs=self.get_public_dbs()
            tables = [item+"."+y.get('Table') for item in dbs for x in self.execute(
                f"""SHOW TABLES FROM {item}"""
            ) for y in x if y.get('Table')]
            print(dbs,tables)
            return tables
    def list_table_with_schema(self, table_names: tp.Optional[tp.List[str]] = None):
        with self._get_conn() as conn:
            with conn.cursor() as cur:
                where_conditions = []
                params = {}
                # dbs=[]

                results=[]
                if not table_names:
                    table_names=self.list_table(db=self.db_name)
                for tab in table_names:
                    try:
                        cur.execute(f"""SHOW COLUMNS FROM {tab}""")
                        for item in cur.fetchall():
                            for i in item:
                                if "." in tab:
                                    table_schema,table_name=tab.rsplit(".",1)
                                else:
                                    table_schema=""
                                    table_name=tab
                                results.append((
                                    table_schema,
                                    table_name,
                                    i.get('Column',''),
                                    i.get('Type',''),
                                ))
                    except Exception as e:
                        print(e)
                databases: tp.Dict[str, tp.Dict[str, tp.List]] = defaultdict(lambda: defaultdict(list))
                for database, table_name, column_name, data_type in results:
                    databases[database][table_name].append({
                        "column_name": column_name,
                        "data_type": data_type,
                    })

                return DatabaseWithSchemaDict({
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
                })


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
        InhouseQueryAPIHandlerV2(
            "http://0.0.0.0:30001/execute/",
            "ducna"
        ).execute("SELECT * FROM vetc_dataset.customer_mg_analysis LIMIT 10")
    )
    print(
        InhouseQueryAPIHandlerV2(
            "http://0.0.0.0:30001/execute/",
            "ducna"
        ).get_public_dbs()
    )
    print(
        InhouseQueryAPIHandlerV2(
            "http://0.0.0.0:30001/execute/",
            "ducna"
        ).list_table()
    )
    print("OKKKKKKKKKKKKKKKKKKKKKKKKKKkkkk")
    print(
        InhouseQueryAPIHandlerV2(
            "http://0.0.0.0:30001/execute/",
            "ducna"
        ).list_table_with_schema()
    )
    print(
        InhouseQueryAPIHandlerV2(
            "http://0.0.0.0:30001/execute/",
            "ducna"
        ).list_table_with_constraint()
    )