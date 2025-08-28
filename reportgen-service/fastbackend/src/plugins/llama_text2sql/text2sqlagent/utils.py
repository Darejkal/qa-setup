from llama_index.core.tools import FunctionTool


def llama_index_tool(func):
    return FunctionTool.from_defaults(func)


def get_code_retrieval_space(space_id: str = str(None)):
    return f"code_{space_id}"
