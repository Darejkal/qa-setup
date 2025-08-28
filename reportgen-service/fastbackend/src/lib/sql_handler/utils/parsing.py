import networkx as nx
import pydantic
import typing as tp
import itertools
import json
import sqlglot.expressions
from sqlglot.optimizer import (
    qualify,
    annotate_types,
    eliminate_ctes,
    eliminate_joins,
    eliminate_subqueries,
    optimize as sqlglot_optimize,
    simplify,
)
from sqlglot import parse as sqlglot_parse
import sqlglot.optimizer
import sqlglot.optimizer.scope
import logging
import os
from .qualify_tables_with_db import qualify_tables_with_db
import sqlglot.schema

logger = logging.getLogger(__name__)


class ConnectedColumnRule:
    def __init__(self, rule_graph=nx.Graph()):
        self.rule_graph = rule_graph

    @classmethod
    def from_config(cls, config: tp.Iterable[tp.Iterable[str]]):
        rule_graph = nx.Graph()
        for item in config:
            rule_graph.add_nodes_from(item)
            rule_graph.add_edges_from(itertools.product(item, repeat=2))
        return cls(rule_graph=rule_graph)

    @classmethod
    def from_json(cls, path):
        with open(path) as fi:
            doc = json.load(fi)
            return cls.from_config(doc)


_DEFAULT_RULE_FILENAME = os.path.join(
    os.path.dirname(__file__), "ensure_relationship_best_effort.json"
)
try:
    DEFAULT_RULE = ConnectedColumnRule.from_json(_DEFAULT_RULE_FILENAME)
except:
    DEFAULT_RULE = ConnectedColumnRule()

import sqlglot
import typing as tp
from sqlglot.dialects.dialect import DialectType
from sqlglot.optimizer.scope import Scope, build_scope
import itertools
import networkx as nx


class InvalidatableException(Exception):
    pass


class ValidateException(Exception):
    pass


class InternalValidateException(Exception):
    pass


def _extract_column_from_container(potential_column: sqlglot.exp.Expression):
    if isinstance(potential_column, sqlglot.exp.Column):
        return potential_column
    if isinstance(potential_column, sqlglot.exp.Alias):
        return _extract_column_from_container(potential_column.this)
    if (
        isinstance(potential_column, sqlglot.exp.Func)
        and len(potential_column.expressions) == 1
    ):
        return _extract_column_from_container(potential_column.expressions[0])
    return None


def _find_column_origin(
    col: sqlglot.exp.Column,
    existing_ctes: tp.Dict[str, sqlglot.exp.Expression],
    dialect: DialectType,
) -> sqlglot.exp.Column:
    """
    Must call eliminate_ctes beforehand
    """
    if col.db or col.table not in existing_ctes:
        return col
    next_ctes = {**existing_ctes}
    cte = next_ctes.pop(col.table)
    if isinstance(cte, sqlglot.exp.Select):
        for item in cte.expressions:
            if candidate := _extract_column_from_container(item):
                if col.name in (candidate.name, candidate.alias):
                    return _find_column_origin(
                        candidate,
                        existing_ctes=next_ctes,
                        dialect=dialect,
                    )
    elif isinstance(cte, sqlglot.exp.Table):
        return _find_column_origin(
            col=sqlglot.exp.Column(**{**col.args, "table": cte.name, "db": cte.db}),
            existing_ctes=next_ctes,
            dialect=dialect,
        )
    raise InvalidatableException(f"Cannot extract cte {cte}")


def qualify_sql_code(
    query: str,
    dialect: DialectType,
    schema: tp.Optional[tp.Dict] = None,
):
    results = []
    for expression in sqlglot_parse(query, dialect=dialect):
        optimized = sqlglot_optimize(
            expression,
            dialect=dialect,
            rules=[
                qualify_tables_with_db,
                # qualify.qualify,
                # simplify.simplify,
                # eliminate_subqueries.eliminate_subqueries,
                # eliminate_ctes.eliminate_ctes,
            ],
            schema=schema,
        )
        results.append(optimized.sql(dialect=dialect,pretty=True))
    return "\n".join(results)

def qualify_sql_table(
    query: str,
    dialect: DialectType,
    schema: tp.Optional[tp.Dict] = None,
):
    results = []
    for expression in sqlglot_parse(query, dialect=dialect):
        optimized = sqlglot_optimize(
            expression,
            dialect=dialect,
            rules=[
                qualify_tables_with_db,
            ],
            schema=schema,
        )
        results.append(optimized.sql(dialect=dialect,pretty=True))
    return "\n".join(results)

def ensure_relationship_best_effort(
    expression: sqlglot.exp.Expression,
    dialect: DialectType,
    rule: ConnectedColumnRule = DEFAULT_RULE,
    strict=False,
    schema: tp.Optional[tp.Dict] = None,
):
    tree = sqlglot_optimize(
        expression,
        dialect=dialect,
        rules=[
            qualify.qualify,
            eliminate_subqueries.eliminate_subqueries,
            simplify.simplify,
            # eliminate_ctes.eliminate_ctes,
        ],
        schema=schema,
    )
    tree = sqlglot_parse(re.sub(r"(\w+) AS \1", r"\g<1>", tree.sql(dialect)), dialect=dialect)[
        0
    ]
    # logger.info(tree.sql(dialect=dialect, pretty=True))
    root = build_scope(tree)
    if not root:
        raise ValueError("Not a scope")
    sources: tp.Dict[str, sqlglot.optimizer.scope.Scope] = root.sources
    existing_ctes: tp.Dict[str, sqlglot.exp.Expression] = {}
    for alias_or_name, item in sources.items():
        if isinstance(item, sqlglot.optimizer.scope.Scope):
            if item.expression.name:
                alias_or_name = item.expression.name
            existing_ctes[alias_or_name] = item.expression
        elif (
            isinstance(item, sqlglot.exp.Expression)
            and item.name
            and alias_or_name != item.name
        ):
            existing_ctes[alias_or_name] = item
    errors = []

    def _hanlde_column_origin(col: sqlglot.exp.Column):
        col = _find_column_origin(col, existing_ctes, dialect)
        original_col_list = [col.sql(dialect=dialect)]
        # Order: db.table.col >> table.col
        if col.db:
            original_col_list.append(
                sqlglot.exp.Column(**{**col.args, "db": None}).sql(dialect=dialect)
            )
        original_col_list = [
            item for item in original_col_list if rule.rule_graph.has_node(item)
        ]
        return original_col_list

    for node in tree.walk():
        try:
            if (
                isinstance(node, sqlglot.exp.EQ)
                and (olc := _extract_column_from_container(node.left))
                and (orc := _extract_column_from_container(node.right))
            ):
                try:
                    lcs = _hanlde_column_origin(olc)
                    rcs = _hanlde_column_origin(orc)
                    if not lcs or not rcs:
                        if strict:
                            raise InternalValidateException()
                        else:
                            continue
                    _ok = False
                    for a, b in list(itertools.product(lcs, rcs)):
                        if rule.rule_graph.has_edge(a, b):
                            _ok = True
                            break
                    if not _ok:
                        raise InternalValidateException()
                except InternalValidateException:
                    subtitute_suggestion = "\n".join(
                        [
                            f"- Column {item} can be joined with: {list(rule.rule_graph.neighbors(item))}"
                            for item in [*lcs, *rcs]
                        ]
                    )
                    if subtitute_suggestion:
                        subtitute_suggestion += (
                            f"Potential subtitute candiates:\n{subtitute_suggestion}"
                        )
                    errors.append(
                        f"""JOIN between {olc.sql(dialect=dialect)}{'/'+lcs[0].sql(dialect=dialect) if lcs else ""} and {orc.sql(dialect=dialect)}{'/'+rcs[0].sql(dialect=dialect) if rcs else ""} is not allowed.
{subtitute_suggestion}
"""
                    )
        except InvalidatableException:
            import traceback

            logger.warning(traceback.format_exc())
            pass
    if errors:
        raise ValidateException("\n\n".join(errors))


import re


def get_all_subtables(
    expression: sqlglot.exp.Expression,
    dialect: DialectType,
    schema: tp.Optional[tp.Dict] = None,
) -> tp.List[str]:
    tree = sqlglot_optimize(
        expression,
        dialect=dialect,
        rules=[
            qualify.qualify,
            eliminate_subqueries.eliminate_subqueries,
        ],
        schema=schema,
    )
    tree = sqlglot_parse(re.sub(r"(\w+) AS \1", r"\g<1>", tree.sql(dialect)), dialect=dialect)[
        0
    ]
    root = build_scope(tree)
    return [item.expression.sql(dialect) for item in root.cte_scopes + [root]]


def _test():
    parsed = sqlglot.parse_one(
        """ 
    WITH HighSalaryEmployees AS (
        SELECT
            employee_id,
            first_name,
            department_id
        FROM
            employees
        WHERE
            salary > 5000
    )
    SELECT
        hse.employee_id,
        hse.first_name,
        departments.department_name,
        l.city
    FROM
        HighSalaryEmployees hse,
        departments
    JOIN
        db.locations l ON departments.location_id = toString(l.location_id)
    WHERE
        hse.department_id = departments.department_id
        AND l.country_id = 'US';
    """,
        dialect="clickhouse",
    )
    try:
        ensure_relationship_best_effort(
            rule=ConnectedColumnRule.from_config(
                [
                    {"departments.location_id", "db.locations.location_id"},
                    # ["employees.department_id","departments.department_id"]
                ]
            ),
            expression=parsed,
            dialect="clickhouse",
            strict=True,
        )
    except ValidateException as e:
        assert (
            "JOIN between hse.department_id and departments.department_id is not allowed"
            in str(e)
        )
    else:
        raise Exception("No exception raised??")
    ensure_relationship_best_effort(
        rule=ConnectedColumnRule.from_config(
            [
                {"departments.location_id", "db.locations.location_id"},
                ["employees.department_id", "departments.department_id"],
            ]
        ),
        expression=parsed,
        dialect="clickhouse",
    )
    ensure_relationship_best_effort(
        rule=ConnectedColumnRule.from_config(
            [
                {"departments.location_id", "db.locations.location_id"},
                # ["employees.department_id","departments.department_id"]
            ]
        ),
        expression=parsed,
        dialect="clickhouse",
        strict=False,
    )
    # print(get_all_subtables(expression=parsed, dialect="clickhouse"))


if __name__ == "__main__":
    logger.setLevel(logging.ERROR)
    _test()
