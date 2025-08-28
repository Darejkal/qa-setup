from sqlglot import parse as sqlglot_parse
from sqlglot.dialects.dialect import DialectType
import sqlglot
import typing as tp


def get_table_identifiers(
    expression: sqlglot.exp.Expression,
) -> tp.Set[str]:
    tables = {
        table.alias_or_name for table in expression.find_all(sqlglot.expressions.Table)
    }
    return tables


def inject_ctes(
    expression: sqlglot.exp.Expression,
    ctes: tp.List[sqlglot.exp.CTE],
):
    """
    Warning: In-place modification -An
    """
    if "with" in expression.arg_types:
        expression.args["with"] = expression.args.get("with", []) + ctes
    else:
        # not supported, TODO: implement as devired tables
        raise NotImplementedError("not supported, TODO: implement as devired tables")
    return expression
