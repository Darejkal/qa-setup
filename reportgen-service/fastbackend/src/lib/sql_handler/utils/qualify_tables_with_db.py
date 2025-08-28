from __future__ import annotations

import itertools
import typing as t

from sqlglot import alias, exp
from sqlglot.dialects.dialect import DialectType
from sqlglot.helper import csv_reader, name_sequence
from sqlglot.optimizer.scope import Scope, traverse_scope
from sqlglot.schema import Schema, ensure_schema
from thefuzz import process as thefuzz_process

if t.TYPE_CHECKING:
    from sqlglot._typing import E


def _get_all_table_with_db(schema: t.Optional[t.Dict] = None):
    if not isinstance(schema, dict):
        return 0, {}
    table_with_db = {}
    max_child_depth = 0
    for k, v in schema.items():
        md, twd = _get_all_table_with_db(v)
        max_child_depth = max(max_child_depth, md)
        table_with_db = {**table_with_db, **twd}
        if md == 2:
            for table in v.keys():
                table_with_db[table] = k
    return max_child_depth + 1, table_with_db


def get_all_table_with_db(schema: t.Optional[Schema] = None):
    sc = schema.mapping
    return _get_all_table_with_db(sc)[1]


def qualify_tables_with_db(
    expression: E,
    schema: t.Optional[Schema | t.Dict] = None,
    infer_csv_schemas: bool = False,
    dialect: DialectType = None,
    strict=True,
) -> E:
    errors = []
    schema = ensure_schema(schema)
    next_alias_name = name_sequence("_q_")
    table_with_db = get_all_table_with_db(schema)

    def _qualify(table: exp.Table) -> None:
        if isinstance(table.this, exp.Identifier):
            if not table.args.get("db"):
                if table.name in table_with_db:
                    table.set("db", table_with_db[table.name])
                else:
                    suggestions = [
                        x[0]
                        for x in thefuzz_process.extract(
                            query=table.name,
                            choices=list(table_with_db.keys()),
                            limit=3,
                        )
                    ]
                    suggestion_text = (
                        f" Did you mean {' '.join(suggestions)}?" if suggestions else ""
                    )
                    errors.append(f"Table {table.name} not found." + suggestion_text)

    for scope in traverse_scope(expression):
        for derived_table in itertools.chain(scope.ctes, scope.derived_tables):
            if isinstance(derived_table, exp.Subquery):
                unnested = derived_table.unnest()
                if isinstance(unnested, exp.Table):
                    joins = unnested.args.pop("joins", None)
                    derived_table.this.replace(
                        exp.select("*").from_(unnested.copy(), copy=False)
                    )
                    derived_table.this.set("joins", joins)

            if not derived_table.args.get("alias"):
                alias_ = next_alias_name()
                derived_table.set(
                    "alias", exp.TableAlias(this=exp.to_identifier(alias_))
                )
                scope.rename_source(None, alias_)

            pivots = derived_table.args.get("pivots")
            if pivots and not pivots[0].alias:
                pivots[0].set(
                    "alias", exp.TableAlias(this=exp.to_identifier(next_alias_name()))
                )

        table_aliases = {}

        for name, source in scope.sources.items():
            if isinstance(source, exp.Table):
                pivots = source.args.get("pivots")
                if not source.alias:
                    # Don't add the pivot's alias to the pivoted table, use the table's name instead
                    if pivots and pivots[0].alias == name:
                        name = source.name

                    # Mutates the source by attaching an alias to it
                    alias(
                        source,
                        name or source.name or next_alias_name(),
                        copy=False,
                        table=True,
                    )

                table_aliases[".".join(p.name for p in source.parts)] = (
                    exp.to_identifier(source.alias)
                )

                if pivots:
                    if not pivots[0].alias:
                        pivot_alias = next_alias_name()
                        pivots[0].set(
                            "alias", exp.TableAlias(this=exp.to_identifier(pivot_alias))
                        )

                    # This case corresponds to a pivoted CTE, we don't want to qualify that
                    if isinstance(scope.sources.get(source.alias_or_name), Scope):
                        continue

                _qualify(source)

                if (
                    infer_csv_schemas
                    and schema
                    and isinstance(source.this, exp.ReadCSV)
                ):
                    with csv_reader(source.this) as reader:
                        header = next(reader)
                        columns = next(reader)
                        schema.add_table(
                            source,
                            {k: type(v).__name__ for k, v in zip(header, columns)},
                            match_depth=False,
                        )
            elif isinstance(source, Scope) and source.is_udtf:
                udtf = source.expression
                table_alias = udtf.args.get("alias") or exp.TableAlias(
                    this=exp.to_identifier(next_alias_name())
                )
                udtf.set("alias", table_alias)

                if not table_alias.name:
                    table_alias.set("this", exp.to_identifier(next_alias_name()))
                if isinstance(udtf, exp.Values) and not table_alias.columns:
                    for i, e in enumerate(udtf.expressions[0].expressions):
                        table_alias.append("columns", exp.to_identifier(f"_col_{i}"))
            else:
                for node in scope.walk():
                    if (
                        isinstance(node, exp.Table)
                        and not node.alias
                        and isinstance(node.parent, (exp.From, exp.Join))
                    ):
                        # Mutates the table by attaching an alias to it
                        alias(node, node.name, copy=False, table=True)

        for column in scope.columns:
            if column.db:
                table_alias = table_aliases.get(
                    ".".join(p.name for p in column.parts[0:-1])
                )

                if table_alias:
                    for p in exp.COLUMN_PARTS[1:]:
                        column.set(p, None)
                    column.set("table", table_alias)
    if strict and errors:
        raise Exception("\n".join(errors))
    return expression
