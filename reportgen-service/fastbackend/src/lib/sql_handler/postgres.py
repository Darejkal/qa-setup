# from .base import (
#     BaseSQLHandler,
#     SQLValidateResult,
#     SQLValidateException,
#     TableWithSchema,
#     TableWithConstraint,
# )
# import typing as tp
# from sqlfmt.query_formatter import Mode, Query
# from contextlib import contextmanager
# from sqlfmt.api import format_string as format_sql_string

# # import sqlfluff
# import logging

# logger = logging.getLogger(__name__)


# class PostgresHandler(BaseSQLHandler):
#     def __init__(self, connection_string: str):
#         raise NotImplementedError
#         # self.connection_string = f"postgresql://{DB_CONFIG['user']}:{DB_CONFIG['password']}@{DB_CONFIG['host']}:{DB_CONFIG['port']}/{DB_CONFIG['database']}"
#         self.connection_string = connection_string

#     @contextmanager
#     def _get_conn(self):
#         import psycopg

#         with psycopg.connect(
#             conninfo=self.connection_string, cursor_factory=psycopg.ClientCursor
#         ) as conn:
#             yield conn

#     def sql_validate(self, text: str, output_style="markdown", linted=True):
#         cleaned_text = text.strip()
#         if "```" in cleaned_text:
#             cleaned_text = cleaned_text.replace("```sql", "")
#             cleaned_text = cleaned_text.replace("```", "")
#             cleaned_text = text.strip()
#         try:
#             with self._get_conn() as conn:
#                 with conn.cursor() as cur:
#                     # sqlfluff.lint(sql=cleaned_text, dialect="postgresql")
#                     logger.warning("Validating______")
#                     logger.warning(f"EXPLAIN {cleaned_text}")
#                     logger.warning("_______")
#                     cur.execute(f"EXPLAIN {cleaned_text}")
#                     results = cur.fetchall()
#                     output = cleaned_text
#                     if linted:
#                         output = format_sql_string(cleaned_text, Mode())
#                     if output_style == "markdown":
#                         output = "```sql\n" + output + "```"
#                     return SQLValidateResult(
#                         output=output,
#                         planning_result=str(results),
#                         output_style=output_style,
#                     )
#         except Exception as e:
#             raise SQLValidateException(
#                 f"Tested the query against EXPLAIN. Exception occurred: {str(e)}"
#             )

#     def get_schema(self, table_name: str) -> tp.Dict[str, tp.List]:
#         "Get detailed information on a SQL table"
#         with self._get_conn() as conn:
#             with conn.cursor() as cur:
#                 if "." in table_name:
#                     arr = table_name.rsplit(".", 1)
#                     tschema, tname = arr[0], arr[1]
#                 else:
#                     tname = table_name
#                     tschema = conn.info.dbname
#                 cur.execute(
#                     """
#                     SELECT table_name, column_name, data_type, is_nullable
#                     FROM information_schema.columns
#                     WHERE table_schema = %s AND table_name=%s
#                     ORDER BY table_name, ordinal_position
#                 """,
#                     (
#                         tschema,
#                         tname,
#                     ),
#                 )

#                 results = cur.fetchall()
#                 tables: tp.Dict[str, tp.List] = {}
#                 for table_name, column_name, data_type, is_nullable in results:
#                     if table_name not in tables:
#                         tables[table_name] = []
#                     tables[table_name].append(
#                         {
#                             "column_name": column_name,
#                             "data_type": data_type
#                             + (" nullable" if is_nullable == "YES" else ""),
#                         }
#                     )
#         return tables

#     def get_constraint(self, table_name: str) -> tp.Dict[str, tp.List]:
#         with self._get_conn() as conn:
#             with conn.cursor() as cur:
#                 cur.execute(
#                     """
#                     SELECT tc.constraint_name,tc.table_name,tc.constraint_type,c.column_name, c.table_schema
#                     FROM information_schema.table_constraints as tc
#                     JOIN information_schema.constraint_column_usage AS ccu USING (constraint_schema, constraint_name)
#                     JOIN information_schema.columns AS c ON c.table_schema = tc.constraint_schema AND tc.table_name = c.table_name AND ccu.column_name = c.column_name
#                     WHERE c.table_schema = %s AND c.table_name=%s
#                 """,
#                     (
#                         conn.info.dbname,
#                         table_name,
#                     ),
#                 )
#                 constraints_by_tables: tp.Dict[str, tp.List] = {}
#                 results = cur.fetchall()
#                 _cols = [
#                     "constraint_name",
#                     "table_name",
#                     "constraint_type",
#                     "column_name",
#                 ]
#                 for item in results:
#                     a = {}
#                     for k, v in zip(_cols, item):
#                         a[k] = v
#                     tbn = a.pop("table_name")
#                     if not constraints_by_tables.get(tbn):
#                         constraints_by_tables[tbn] = []
#                     constraints_by_tables[tbn].append(a)
#         return constraints_by_tables

#     def list_table(self):
#         "Get the list of available tables"
#         with self._get_conn() as conn:
#             with conn.cursor() as cur:
#                 # Query to get the list of tables and their schemas
#                 cur.execute(
#                     """
#                     SELECT table_name
#                     FROM information_schema.tables
#                     WHERE table_type = 'BASE TABLE' AND table_schema = %s
#                     AND table_schema NOT IN ('information_schema', 'pg_catalog')
#                     ORDER BY table_schema;
#                 """,
#                     (conn.info.dbname,),
#                 )

#                 # Fetch all results
#                 tables = cur.fetchall()
#                 return [item[0] for item in tables]

#     def list_table_with_schema(self):
#         with self._get_conn() as conn:
#             with conn.cursor() as cur:
#                 # Query to get the list of tables and their schemas
#                 cur.execute(
#                     """
#                     SELECT table_name, column_name, data_type, is_nullable
#                     FROM information_schema.columns
#                     WHERE table_schema = %s
#                     ORDER BY table_name, ordinal_position;
#                 """,
#                     (conn.info.dbname,),
#                 )

#                 results = cur.fetchall()
#                 tables: tp.Dict[str, tp.List] = {}
#                 for table_name, column_name, data_type, is_nullable in results:
#                     if table_name not in tables:
#                         tables[table_name] = []
#                     tables[table_name].append(
#                         {
#                             "column_name": column_name,
#                             "data_type": data_type
#                             + (" nullable" if is_nullable == "YES" else ""),
#                         }
#                     )
#                 return TableWithSchema.model_validate(tables)

#     def list_table_with_constraint(self):
#         with self._get_conn() as conn:
#             with conn.cursor() as cur:

#                 cur.execute(
#                     """
#                     SELECT tc.constraint_name,tc.table_name,tc.constraint_type,c.column_name, c.table_schema
#                     FROM information_schema.table_constraints as tc
#                     JOIN information_schema.constraint_column_usage AS ccu USING (constraint_schema, constraint_name)
#                     JOIN information_schema.columns AS c ON c.table_schema = tc.constraint_schema AND tc.table_name = c.table_name AND ccu.column_name = c.column_name
#                     WHERE c.table_schema = %s
#                 """,
#                     (conn.info.dbname,),
#                 )
#                 constraints_by_tables: tp.Dict[str, tp.List] = {}
#                 results = cur.fetchall()
#                 _cols = [
#                     "constraint_name",
#                     "table_name",
#                     "constraint_type",
#                     "column_name",
#                 ]
#                 for item in results:
#                     a = {}
#                     for k, v in zip(_cols, item):
#                         a[k] = v
#                     tbn = a.pop("table_name")
#                     if not constraints_by_tables.get(tbn):
#                         constraints_by_tables[tbn] = []
#                     constraints_by_tables[tbn].append(a)
#                 return TableWithConstraint.model_validate(constraints_by_tables)

#     def execute_sql_file(self, sql_file: str):
#         with self._get_conn() as conn:
#             with conn.cursor() as cursor:
#                 with open(sql_file, "r") as file:
#                     sql_script = file.read()
#                 try:
#                     cursor.execute(sql_script)
#                     logger.info("SQL script executed successfully.")
#                 except Exception as e:
#                     logger.error(f"An error occurred: {e}")
#                     raise

#     def execute(self, sql: str):
#         with self._get_conn() as conn:
#             with conn.cursor() as cursor:
#                 cursor.execute(sql)
