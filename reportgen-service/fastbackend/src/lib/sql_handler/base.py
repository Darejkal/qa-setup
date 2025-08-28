import typing as tp
from pydantic import BaseModel, RootModel, Field
import abc
import logging
import functools

logger = logging.getLogger(__name__)


class ColumnSchema(BaseModel):
    column_name: str = Field(default="")
    data_type: str


class TableSchema(BaseModel):
    table_name: str = Field(default="")
    columns: tp.Dict[str, ColumnSchema]


class DatabaseWithSchema(BaseModel):
    database: str = Field(default="")
    tables: tp.Dict[str, TableSchema]


class DatabaseWithSchemaDict(RootModel):
    root: tp.Dict[str, DatabaseWithSchema]

    def __getattr__(self, item: str):
        return self.root[item]
    def __getitem__(self,item:str):
        return self.root[item]
    def get(self, item: str, default=None):
        return self.root.get(item, default)

    def __len__(self):
        return len(self.root)

    def items(self):
        return self.root.items()

    def keys(self):
        return self.root.keys()

    def values(self):
        return self.root.values()

    def get_sqlglot_mapping_schema(self):
        mapping_schema = dict()
        for db in self.root.values():
            if database_name := db.database:
                mapping_schema[database_name] = mapping_schema.get(database_name, {})
                l1container = mapping_schema[database_name]
            else:
                l1container = mapping_schema
            for table in db.tables.values():
                if table_name := table.table_name:
                    l1container[table_name] = l1container.get(table_name, {})
                    l2container = l1container[table_name]
                else:
                    l2container = l1container
                for cols in table.columns.values():
                    l2container[cols.column_name] = cols.data_type
        return mapping_schema


class TableConstraintItem(BaseModel):
    constraint_name: str
    constraint_type: str
    column_name: str


class TableConstraintItemList(RootModel):
    root: tp.List[TableConstraintItem]

    def __iter__(self):
        return iter(self.root)

    def __getitem__(self, item):
        return self.root[item]


class TableWithConstraint(RootModel):
    root: tp.Dict[str, TableConstraintItemList]

    def __getattr__(self, item: str):
        return self.root[item]

    def get(self, item: str, default=None):
        return self.root.get(item, default)

    def __len__(self):
        return len(self.root)

    def items(self):
        return self.root.items()

    def keys(self):
        return self.root.keys()

    def values(self):
        return self.root.values()


class SQLValidateResult(BaseModel):
    output: str
    planning_result: str
    output_style: str


class SQLValidateException(ValueError):
    pass


class BaseSQLHandler(abc.ABC):
    def __init__(self, connection_string: str):
        self.language: str = "base"
        self.connection_string = connection_string

    @functools.cached_property
    @abc.abstractmethod
    def db_name(self) -> tp.Optional[str]:
        raise NotImplementedError

    @abc.abstractmethod
    def get_public_dbs(self, _cursor=None) -> tp.List[str]:
        raise NotImplementedError

    @abc.abstractmethod
    def sql_validate(
        self, text: str, output_style="markdown", linted=True, dynamic=True
    ) -> SQLValidateResult:
        raise NotImplementedError

    @abc.abstractmethod
    def get_schema(self, table_name: str) -> tp.Dict[str, tp.List]:
        "Get detailed information on a SQL table"
        raise NotImplementedError

    @abc.abstractmethod
    def list_table(self, db: tp.Optional[str] = None) -> tp.List[str]:
        raise NotImplementedError

    @abc.abstractmethod
    def list_table_with_schema(
        self, table_names: tp.Optional[tp.List[str]] = None
    ) -> DatabaseWithSchemaDict:
        raise NotImplementedError

    @abc.abstractmethod
    def list_table_with_constraint(
        self, table_names: tp.Optional[tp.List[str]] = None
    ) -> TableWithConstraint:
        raise NotImplementedError

    @abc.abstractmethod
    def execute_sql_file(self, sql_file: str) -> tp.Any:
        raise NotImplementedError

    @abc.abstractmethod
    def execute(self, sql: str, params: tp.Any = None) -> tp.Any:
        raise NotImplementedError
