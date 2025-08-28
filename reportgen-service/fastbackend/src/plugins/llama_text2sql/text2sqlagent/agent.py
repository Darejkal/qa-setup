from llama_index.agent.openai import OpenAIAgent
from llama_index.core.chat_engine.types import (
    AgentChatResponse,
    StreamingAgentChatResponse,
)
from llama_index.llms.openai import OpenAI
from llama_index.llms.openai_like import OpenAILike
from .sql_connection_management import get_sql_handler_from_db
from llama_index.core.llms import ChatMessage, MessageRole
from llama_index.core.chat_engine import SimpleChatEngine
from . import weaviate_handler
from .utils import llama_index_tool
import os
import logging
from .custom_types import ChatResult
import typing as tp

import re
from .custom_types import AgentState
from .constant import CHAT_SUFFIX
from lib.llm_client import llm_factory
from lib.sql_handler import SQLValidateException

import sys

if __name__ != "__main__":
    logging.basicConfig(
        stream=sys.stdout,
        level=logging.DEBUG,
        format=(
            "%(process)d |"
            "%(filename)s: "
            "%(levelname)s: "
            "%(funcName)s(): "
            "%(lineno)d:\t"
            "%(message)s"
        ),
    )
else:
    for handler in logging.root.handlers[:]:
        logging.root.removeHandler(handler)
    logging.basicConfig(level=logging.ERROR)
logger = logging.getLogger(__name__)

import json
import re


def parse_json_response(text: str, target_types: tp.List[tp.Any]) -> tp.Any:
    text = re.sub(r"```(json)?", "", text)
    obj = json.loads(text)
    if isinstance(obj, target_types):
        return obj
    else:
        raise Exception("Not ok")


def get_sqlcode_intent(
    original_code: str, original_intent: str, devired_tables: tp.List[str]
):
    table_list = "\n".join(
        [
            f"""
{i}. 
```sql
{tab}
```
"""
            for i, tab in enumerate(devired_tables)
        ]
    )
    query = f"""
Given this code 
```sql
{original_code}
```
The code is use for: {original_intent}

Given the following devired codes:
{table_list}

Explain for a nontech person what these function is used for in Vietnamese.
Output in json list of string, each item according to a devired code. Only the functionality. No further explanation. Natural language. Infer meaning.
"""
    answer = str(
        llm_factory(
            provider=os.environ.get("LLM_PROVIDER", "openai"),
            model=os.environ.get("LLM_MODEL", "gpt-4o-mini"),
            temperature=0,
            api_key=os.environ["LLM_API_KEY"],
            api_base=os.environ.get("LLM_BASE_URL"),
        )
        .chat(messages=[ChatMessage(content=query)])
        .message.content
    )
    result = [str(item) for item in parse_json_response(answer, (list))]
    return {v: k for k, v in zip(devired_tables, result)}


def get_llm():
    return SimpleChatEngine.from_defaults(
        llm=llm_factory(
            provider=os.environ.get("LLM_PROVIDER", "openai"),
            model=os.environ.get("LLM_MODEL", "gpt-4o-mini"),
            temperature=0,
            api_key=os.environ["LLM_API_KEY"],
            api_base=os.environ.get("LLM_BASE_URL"),
        )
    )


def get_agent(
    chat_history: tp.Union[tp.List[ChatMessage], tp.Tuple[str, str]] = [],
    space_id="None",
):
    if chat_history and isinstance(chat_history[0], tuple):
        ch = []
        for item in chat_history:
            ch.append(ChatMessage(role=MessageRole.USER, content=item[0]))
            ch.append(ChatMessage(role=MessageRole.ASSISTANT, content=item[1]))
    else:
        ch = chat_history
    provider = os.environ.get("LLM_PROVIDER", "openai")
    llm = llm_factory(
        provider=provider,
        model=os.environ.get("LLM_MODEL", "gpt-4o-mini"),
        temperature=0,
        api_key=os.environ["LLM_API_KEY"],
        api_base=os.environ.get("LLM_BASE_URL"),
    )
    if provider == "perplexity" and chat_history:
        ch = [chat_history[0]]
        for item in chat_history[1:]:
            if item.role == ch[-1].role:
                ch[-1].content += "\n\n" + item.content
            else:
                ch.append(item)
        if ch[-1].role == MessageRole.USER:
            ch.append(ChatMessage(role=MessageRole.ASSISTANT, content=""))
        chat_history = ch
    if getattr(llm.metadata, "is_function_calling_model", False):

        @llama_index_tool
        def search_description_tool(query: str):
            "Search for informations on tables and columns based on text query"
            chunks = weaviate_handler.retrieve_chunk(query=query, space_id=space_id)
            return "\n".join([item.text for item in chunks])

        agent = OpenAIAgent.from_tools(
            [search_description_tool],
            llm=llm,
            verbose=False,
            chat_history=chat_history,
        )
    else:
        agent = SimpleChatEngine.from_defaults(llm=llm, chat_history=chat_history)
    return agent


def invoke_agent(
    input: str,
    chat_history: tp.Union[tp.List[ChatMessage], tp.Tuple[str, str]],
    space_id="None",
):
    result: AgentChatResponse = get_agent(
        chat_history=chat_history, space_id=space_id
    ).chat(input)
    return result


def validated_retrieve(query: str, space_id=str(None), retries=3, retriever_top_k=10):
    selected_chunks = []
    raw_chunks = weaviate_handler.retrieve_chunk(
        query=query, space_id=space_id, retriever_top_k=retriever_top_k * (retries + 1)
    )
    for step in range(retries):
        try:
            beg = step * retriever_top_k
            end = (step + 1) * retriever_top_k
            chunks = raw_chunks[beg:end]
            if not chunks:
                break
            chunkstr = "".join(
                [
                    f"<Doc id='{id}'>\n"
                    + item.text
                    + "\n"
                    + item.metadata.get("code", "")
                    + "\n</Doc>"
                    for id, item in enumerate(chunks)
                ]
            )
            check = get_llm().chat(
                message=(
                    f"""\
You are an internal SQL programmer with information about organization's schema.
<Query>
{query}
</Query>
<Document>
{chunkstr}
</Document>
<Task>
Given a query and {len(chunks)} documents. Determine if the documents are related to query.
- If a document is information of the same topic as query, output `relevant` in a newline. 
- If a document is not related and helpful to the query, output `irrelevant` in a newline. 
- You may add explanation in the same line of the format: ["relevant/irrelevant", comment].
- The answer must have exact {len(chunks)} lines.
</Task>
"""
                )
            )
            sep = [
                line
                for line in str(check).lower().strip().split("\n")
                if "relevant" in line
            ]
            assert len(sep) >= len(chunks), f"mismatch number of lines\n {sep}"
            selected_chunks.extend(
                [c for c, o in zip(chunks, sep) if "irrelevant" not in o]
            )
            if len(selected_chunks) > retriever_top_k:
                break
        except Exception as e:
            logging.warning(e)
            continue
    return selected_chunks[:retriever_top_k]


def streaming_plan_chat(
    message: str,
    chat_histories: tp.List[tp.Tuple] = [],
    space_id=str(None),
):
    user_qh = ""
    if chat_histories[-3:]:
        user_qh = (
            "Previous queries:\n"
            + "\n".join(str(item[0]).replace("\n", " ") for item in chat_histories[-3:])
            + "\n"
        )
    else:
        user_qh = "Previous queries:\n None"

    chunks = validated_retrieve(query=message, space_id=space_id)
    context = ""
    if chunks:
        c = "".join(
            [item.text + "\n" + item.metadata.get("code", "") for item in chunks]
        )
        yield {
            "state": "PLANNING",
            "metadata": {"response": "", "nodes": [item.to_dict() for item in chunks]},
        }
        context = f"**Context**:\n\n```\n{c}\n```\n\n"
    else:
        yield {"state": "PLANNING", "metadata": {"response": "", "nodes": []}}
    llm_input = f"""\
<Task>
You are an internal SQL programmer with information about organization's schema.
Final answer must be in **Vietnamese**.\n
Plans how you would write a query based on user requirements. 
The plan should be optimized. The joining columns should have compatible values. 
Do not make assumption on schema. Verify it using tools.
</Task>


<Context>
The context contains descriptions on tables and columns, like how it was created.

{context}
</Context>

<Examples>
Example 1:
Previous queries:
KHCN là khách hàng cá nhân.
Query: Lấy số KHCN active app nhưng chưa định danh thành công, có ít nhất 1 xe còn hoạt động
######################
Output:
```
Số lượng, khách hàng cá nhân, active app, chưa định danh, có ít nhất 1 xe hoạt động
```
### Thông tin cần thiết
-   Số khách hàng cá nhân: count(DISTINCT staging.staging_prod_db_coredb_crm_owner_account.account_id)
### Điều kiện cần thiết
-   Khách hàng cá nhân: staging.staging_prod_db_coredb_crm_owner_account.cust_type = 'I'
-   Active app: JOIN staging.staging_rudderstack_customer_portfolio để loại account không có người dùng và người dùng không có tài khoản
-   Chưa định danh: staging.staging_prod_db_ewalletdb_ewallet_owner_customer.verify_state NOT IN ('VERIFIED','VERIFIED_STATE')
-   Có ít nhất 1 xe hoạt động: staging_prod_db_coredb_crm_owner_subscriber.status = '1'
######################
Example 2:
Previous queries: 
None
Query:  Lấy top 10 KHDN có chi tiêu qua TKGT nhiều nhất trong tháng 1 năm 2025
######################
Output:
```
Top 10 chi tiêu tài khoản giao thông, khách hàng doanh nghiệp, có tài khoản thông, tháng 1 năm 2025
```
### Thông tin cần thiết
-   Số khách hàng: top 10 khách hàng doanh nghiệp staging.staging_prod_db_coredb_crm_owner_account_transaction.account_id, sum(staging_prod_db_coredb_crm_owner_account_transaction.amount)
### Điều kiện cần thiết
-   Tháng 1 năm 2025: date_trunc('month', trans_datetime + toIntervalHour(7)) = '20250101' (do cột trans_datetime lưu ở GMT, cần chuyển sang GMT+7)
-   Loại giao dịch tài khoản: account_trans_type = '2'
-   Trạng thái tự động xác nhận giao dịch: autocommit_status = '1'
-   Loại giao dịch không phải là chuyển khoản hoặc rút tiền: trans_type NOT IN ('TRANSFER', 'WITHDRAWAL')
-   Khách hàng doanh nghiệp: a.cust_type = 'C'
-   Có tài khoản giao thông: INNER JOIN staging.staging_prod_db_coredb_crm_owner_account
-   LIMIT top 10 DESC
</Examples>

<Query History>
{user_qh}
</Query History>

<Query>
{message}
</Query>
"""

    response: StreamingAgentChatResponse = get_agent(
        chat_history=[], space_id=space_id
    ).stream_chat(llm_input)
    for item in response.response_gen:
        yield {"state": "PLANNING", "metadata": {"response": str(item)}}


def streaming_plan_chat_dbt(
    message: str,
    chat_histories: tp.List[tp.Tuple] = [],
    space_id=str(None),
):
    user_qh = ""
    if chat_histories[-3:]:
        user_qh = (
            "Previous queries:\n"
            + "\n".join(str(item[0]).replace("\n", " ") for item in chat_histories[-3:])
            + "\n"
        )
    else:
        user_qh = "Previous queries:\n None"

    chunks = validated_retrieve(query=message, space_id=space_id)
    context = ""
    if chunks:
        c = "".join(
            [item.text + "\n" + item.metadata.get("code", "") for item in chunks]
        )
        context = f"**Context**:\n\n```\n{c}\n```\n\n"
        yield {
            "state": "PLANNING",
            "metadata": {"response": "", "nodes": [item.to_dict() for item in chunks]},
        }
    else:
        yield {"state": "PLANNING", "metadata": {"response": "", "nodes": []}}
    llm_input = f"""\
<Task>
You are an internal SQL dbt programmer with information about organization's schema.
Final answer must be in **Vietnamese**.\n
Plans how you would write a query based on user requirements. 
The plan should be optimized. The joining columns should have compatible values. 
Do not make assumption on schema. Verify it using tools.
</Task>


<Context>
The context contains descriptions on tables and columns, like how it was created.

{context}
</Context>

<Examples>
Example 1:
Previous queries:
KHCN là khách hàng cá nhân.
Query: Lấy số KHCN active app nhưng chưa định danh thành công, có ít nhất 1 xe còn hoạt động
######################
Output:
```
Số lượng, khách hàng cá nhân, active app, chưa định danh, có ít nhất 1 xe hoạt động
```
### Thông tin cần thiết
-   Số khách hàng cá nhân: count(DISTINCT staging.staging_prod_db_coredb_crm_owner_account.account_id)
### Điều kiện cần thiết
-   Khách hàng cá nhân: staging.staging_prod_db_coredb_crm_owner_account.cust_type = 'I'
-   Active app: JOIN staging.staging_rudderstack_customer_portfolio để loại account không có người dùng và người dùng không có tài khoản
-   Chưa định danh: staging.staging_prod_db_ewalletdb_ewallet_owner_customer.verify_state NOT IN ('VERIFIED','VERIFIED_STATE')
-   Có ít nhất 1 xe hoạt động: staging_prod_db_coredb_crm_owner_subscriber.status = '1'
- Sử dụng macro source để tham chiếu
######################
Example 2:
Previous queries: 
None
Query:  Lấy top 10 KHDN có chi tiêu qua TKGT nhiều nhất trong tháng 1 năm 2025
######################
Output:
```
Top 10 chi tiêu tài khoản giao thông, khách hàng doanh nghiệp, có tài khoản thông, tháng 1 năm 2025
```
### Thông tin cần thiết
-   Số khách hàng: top 10 khách hàng doanh nghiệp staging.staging_prod_db_coredb_crm_owner_account_transaction.account_id, sum(staging_prod_db_coredb_crm_owner_account_transaction.amount)
### Điều kiện cần thiết
-   Tháng 1 năm 2025: date_trunc('month', trans_datetime + toIntervalHour(7)) = '20250101' (do cột trans_datetime lưu ở GMT, cần chuyển sang GMT+7)
-   Loại giao dịch tài khoản: account_trans_type = '2'
-   Trạng thái tự động xác nhận giao dịch: autocommit_status = '1'
-   Loại giao dịch không phải là chuyển khoản hoặc rút tiền: trans_type NOT IN ('TRANSFER', 'WITHDRAWAL')
-   Khách hàng doanh nghiệp: a.cust_type = 'C'
-   Có tài khoản giao thông: INNER JOIN staging.staging_prod_db_coredb_crm_owner_account
-   LIMIT top 10 DESC
- Sử dụng macro source để tham chiếu
</Examples>

<Query History>
{user_qh}
</Query History>

<Query>
{message}
</Query>
"""

    response: StreamingAgentChatResponse = get_agent(
        chat_history=[], space_id=space_id
    ).stream_chat(llm_input)
    for item in response.response_gen:
        yield {"state": "PLANNING", "metadata": {"response": str(item)}}


def streaming_code_fix_subchat(
    original_query: str,
    initial_code: str,
    initial_error: tp.Optional[Exception] = None,
    max_loop=3,
    space_id=str(None),
):
    sqlhandler = get_sql_handler_from_db(space_id=space_id)
    if sqlhandler:
        sql_validate = sqlhandler.sql_validate
    else:
        sql_validate = lambda text, *args, **kwargs: text
    code = initial_code
    error = initial_error
    contexts = []
    for _ in range(max_loop):
        llm_input = f"""\
**Task Description:**
You are an SQL database expert tasked with correcting a SQL query. A previous attempt to run a query
did not yield the correct results, either due to errors in execution or because the result returned was empty
or unexpected. Your role is to analyze the error based on the provided database schema and the details of
the failed execution, and then provide a corrected version of the SQL query.
**Procedure:**
1. Review Database Schema:
- Examine the table creation statements to understand the database structure.
2. Analyze Query Requirements:
- Original Question: Consider what information the query is supposed to retrieve.
- Hint: Use the provided hints to understand the relationships and conditions relevant to the query.
- Executed SQL Query: Review the SQL query that was previously executed and led to an error or
- DO NOT regenerate previous SQL code, only generate FIXED SQL code.
incorrect result.
- Execution Result: Analyze the outcome of the executed query to identify why it failed (e.g., syntax
errors, incorrect column references, logical mistakes).
3. Correct the Query:
- Modify the SQL query to address the identified issues, ensuring it correctly fetches the requested data
according to the database schema and query requirements.
4. Language
- Your target language is **Vietnamese**
**Output Format:**
SQL code in ```sql```
======= Your task =======
**************************
The original question is:
```
{original_query}
```
The SQL query executed was:
```
{code}
```
The execution result:
```
{str(error)}
```
**************************
Based on the question, table schema and the previous query, analyze the result try to fix the query. The answer must follow the original question.
"""
        try:
            if error:
                err_str = str(error).replace("```", "")
                yield {
                    "state": "FIXING",
                    "metadata": {
                        "response": f"Got error from validating the generated code:\n\n{err_str}\n\n Proposing a fix...\n\n"
                    },
                }
                response_gen: StreamingAgentChatResponse = get_agent(
                    [*contexts], space_id=space_id
                ).stream_chat(llm_input)
                response_list = []
                for item in response_gen.response_gen:
                    yield {"state": "FIXING", "metadata": {"response": item}}
                    response_list.append(item)
                response = "".join(response_list)
                matches = list(re.finditer(r"```sql(.*)```", response, flags=re.DOTALL))
                matched_patterns = [match.group(1) for match in matches]
                if not matched_patterns:
                    raise SQLValidateException(
                        "You must include SQL code in your response."
                    )
                code = "\n;\n".join(matched_patterns)
            logger.info(f"CHECKING {code}")
            yield {"state": "FIXING", "metadata": {"response": "\n\n"}}
            validated_code = sql_validate(text=code).output
            yield {
                "state": "RESULT",
                "metadata": {"response": f"### Kết quả:\n\n {validated_code}\n\n"},
            }
            error = None
            break
        except SQLValidateException as e:
            logger.info(e)
            error = e
    if error:
        yield {"state": "RESULT", "metadata": {"response": f"```\n{code}\n```\n\n"}}
        raise SQLValidateException(str(error))


def streaming_code_chat_b(
    message,
    chat_histories: tp.List[tp.Tuple] = [],
    max_loop=5,
    space_id=str(None),
    init_with_retrieval=True,
    dialect="clickhouse",
):
    try:
        chat_history = []
        errors = []
        result = ""
        if chat_histories:
            qh = (
                "**History**:\n"
                + "\n\n".join(
                    f"- Human:\n{item[0]}\n- Chatbot:\n{item[1]}\n"
                    for item in chat_histories[-3:]
                )
                + "\n\n"
            )
        else:
            qh = ""
        llm_input = (
            f"You are an internal {dialect} SQL programmer with information about organization's schema. Final answer must be in **Vietnamese**. Be concise.\n"
            f"Write query to fetch, parse and navigate between the {dialect} tables according to user requirements.\n\n "
            f"Use optimization techniques for {dialect} if needed. Before generating SQL code, please list down the columns and tables that you will use, join or check. \n\n"
            "You must include SQL code in markdown ```sql``` in your response."
            f"{qh}"
            f"**Query**:\n{message}"
        )
        contexts = []
        if init_with_retrieval:
            chunks = weaviate_handler.retrieve_chunk(query=message, space_id=space_id)
            context = ""
            if chunks:
                c = "\n".join([item.text for item in chunks])
                context = f"**Context**:\n\n```\n{c}\n```\n\n"
                contexts.append(ChatMessage(content=context))

        result_stream: StreamingAgentChatResponse = get_agent(
            [*contexts], space_id=space_id
        ).stream_chat(llm_input)
        results = []
        for item in result_stream.response_gen:
            results.append(item)
            yield item
        yield "\n\n"
        result = "".join(results)
        matches = list(re.finditer(r"```sql.*```", result, flags=re.DOTALL))
        matched_patterns = [match.group() for match in matches]
        try:
            if not matched_patterns:
                yield "Trying to generate SQL code.\n\n"
                raise SQLValidateException("You must generate SQL code.")
            for i, match in enumerate(matched_patterns, start=1):
                try:
                    yield from streaming_code_fix_subchat(
                        original_query=message,
                        initial_code=match,
                        space_id=space_id,
                        max_loop=max_loop,
                    )
                except SQLValidateException as e:
                    raise
        except SQLValidateException as e:
            logger.info(e)
            pass
        except Exception as e:
            raise e
        logger.warning("last_e reached")
        # yield "**Warning**: Vòng lặp check code vượt quá giới hạn. Code có thể chưa chạy được.\n\n"
    except Exception as e:
        import traceback

        logger.warning(traceback.format_exc())
        yield f"Encountered error: {str(e)}.\n\n"


def streaming_code_chat(
    message,
    chat_histories: tp.List[tp.Tuple] = [],
    max_loop=5,
    space_id=str(None),
    init_with_retrieval=True,
    dialect="clickhouse",
):
    try:
        result = ""
        if chat_histories:
            qh = (
                "**History**:\n"
                + "\n\n".join(
                    f"- Human:\n{item[0]}\n- Chatbot:\n{item[1]}\n"
                    for item in chat_histories[-3:]
                )
                + "\n\n"
            )
        else:
            qh = ""
        llm_input = (
            f"You are an internal {dialect} SQL programmer with information about organization's schema. Final answer must be in **Vietnamese**.\n"
            f"Write query to fetch, parse and navigate between the {dialect} tables according to user requirements.\n\n "
            f"Use optimization techniques for {dialect} if needed. \n\n"
            "You must generate SQL code in ```sql```."
            f"{qh}"
            f"**Query**:\n{message}"
        )
        contexts = []
        if init_with_retrieval:
            chunks = weaviate_handler.retrieve_chunk(query=message, space_id=space_id)
            context = ""
            if chunks:
                c = "\n".join(
                    [
                        item.text + "\n" + item.metadata.get("code", "")
                        for item in chunks
                    ]
                )
                context = f"**Context**:\n\n```\n{c}\n```\n\n"
                yield {
                    "state": "CODING",
                    "metadata": {"nodes": [item.to_dict() for item in chunks]},
                }
                contexts.append(ChatMessage(content=context))
            else:
                yield {"state": "CODING", "metadata": {"nodes": []}}
        result_stream: StreamingAgentChatResponse = get_agent(
            [*contexts], space_id=space_id
        ).stream_chat(llm_input)
        results = []
        for item in result_stream.response_gen:
            results.append(item)
            yield {"state": "CODING", "metadata": {"response": str(item)}}
        yield {"state": "CODING", "metadata": {"response": "\n\n"}}
        # result = "".join(results)
        # matches = list(re.finditer(r"```sql.*```", result, flags=re.DOTALL))
        # matched_patterns = [match.group() for match in matches]
        # try:
        #     if not matched_patterns:
        #         yield {
        #             "state": "CODING",
        #             "metadata": {"response": "Trying to generate SQL code.\n\n"},
        #         }
        #         raise SQLValidateException(
        #             "You must include SQL code in your response."
        #         )
        #     for i, match in enumerate(matched_patterns, start=1):
        #         yield from streaming_code_fix_subchat(
        #             original_query=message,
        #             initial_code=match,
        #             space_id=space_id,
        #             max_loop=max_loop,
        #         )
        # except SQLValidateException as e:
        #     logger.info(e)
        #     yield {
        #         "state": "RESULT",
        #         "metadata": {
        #             "response": "\n\n**Warning**:\n Vòng lặp check code vượt quá giới hạn. Code có thể chưa chạy được.\n\n"
        #         },
        #     }
        # except Exception as e:
        #     raise e
    except Exception as e:
        import traceback

        logger.warning(traceback.format_exc())
        yield f"Encountered error: {str(e)}.\n\n"


def streaming_chatda(
    message,
    chat_histories: tp.List[tp.Tuple] = [],
    space_id=str(None),
    init_with_retrieval=True,
):
    user_qh = ""
    if chat_histories[-3:]:
        user_qh = (
            "Previous queries:\n"
            + "\n".join(str(item[0]).replace("\n", " ") for item in chat_histories[-3:])
            + "\n"
        )
    else:
        user_qh = "Previous queries:\n None"
    chunks = []
    if init_with_retrieval:
        for item in "Xin chờ chút, đang thanh lọc thông tin ở mức cao.".split(" "):
            yield {
                "state": "PLANNING",
                "metadata": {"response": item + " "},
            }
        yield {
            "state": "PLANNING",
            "metadata": {"response": "\n\n"},
        }
        chunks = validated_retrieve(query=message, space_id=space_id)
    context = ""
    if chunks:
        c = "".join(
            [item.text + "\n" + item.metadata.get("code", "") for item in chunks]
        )
        context = f"<Context>\n\n```\n{c}\n```\n\n</Context>"
        yield {
            "state": "PLANNING",
            "metadata": {"response": "", "nodes": [item.to_dict() for item in chunks]},
        }
    else:
        yield {"state": "PLANNING", "metadata": {"response": "", "nodes": []}}
    llm_input = f"""\
<Task>
You are an internal SQL dbt programmer with information about organization's schema.
Final answer must be in **Vietnamese**. Any SQL identifier must not be translated.
Answer the user question on the database schema given functional calling and contexts.
Clearly state a detailed explanation if lack informations not enough.
</Task>
{context}
<Query History>
{user_qh}
</Query History>

<Query>
{message}
</Query>
"""

    response: StreamingAgentChatResponse = get_agent(
        chat_history=[], space_id=space_id
    ).stream_chat(llm_input)
    for item in response.response_gen:
        yield {"state": "PLANNING", "metadata": {"response": str(item)}}


def streaming_chatdbt(
    message,
    chat_histories: tp.List[tp.Tuple] = [],
    space_id=str(None),
    init_with_retrieval=True,
):
    user_qh = ""
    if chat_histories[-3:]:
        user_qh = (
            "Previous queries:\n"
            + "\n".join(str(item[0]).replace("\n", " ") for item in chat_histories[-3:])
            + "\n"
        )
    else:
        user_qh = "Previous queries:\n None"
    chunks = []
    if init_with_retrieval:
        for item in "Đang tìm kiếm".split(" "):
            yield {
                "state": "PLANNING",
                "metadata": {"response": item + " "},
            }
        yield {
            "state": "PLANNING",
            "metadata": {"response": "\n\n"},
        }
        chunks = validated_retrieve(
            query=message, space_id=space_id, retries=8, retriever_top_k=20
        )
    context = ""
    if chunks:
        c = "".join(
            [item.text + "\n" + item.metadata.get("code", "") for item in chunks]
        )
        context = f"<Context>\n\n```\n{c}\n```\n\n</Context>"
        yield {
            "state": "PLANNING",
            "metadata": {"response": "", "nodes": [item.to_dict() for item in chunks]},
        }
    else:
        yield {"state": "PLANNING", "metadata": {"response": "", "nodes": []}}
    llm_input = f"""\
<Task>
You are an internal SQL dbt programmer with information about organization's schema.
Final answer must be in **Vietnamese**. Any SQL identifier must not be translated.
Generate a DBT model based on the given information
</Task>
{context}
<Query History>
{user_qh}
</Query History>

<Query>
{message}
</Query>
"""

    response: StreamingAgentChatResponse = get_agent(
        chat_history=[], space_id=space_id
    ).stream_chat(llm_input)
    for item in response.response_gen:
        yield {"state": "PLANNING", "metadata": {"response": str(item)}}


from functools import wraps


def response_dump_json(func):
    @wraps(func)
    def _func(*args, **kwargs):
        for item in func(*args, **kwargs):
            yield (json.dumps(item) + "\n").encode()

    return _func


@response_dump_json
def streaming_chatbot(
    message: str,
    chat_histories: tp.List[tp.Tuple[str, str]] = [],
    max_loop=3,
    agent_state: tp.Optional[AgentState] = None,
    space_id=str(None),
):
    if not agent_state:
        agent_state = AgentState()
    message = message.strip()
    yield agent_state.model_dump()
    if agent_state.state == "PLANNING":
        query_plan_list = []
        for item in streaming_plan_chat(
            message=message, chat_histories=chat_histories, space_id=space_id
        ):
            yield item
            if r := item.get("metadata", {}).get("response"):
                query_plan_list.append(str(r))
        yield {"state": "PLANNING", "metadata": {"response": "\n\n"}}

        chat_histories.append((message, "".join(query_plan_list)))
        agent_state.progress()
        yield agent_state.model_dump()
    if agent_state.state == "CODING":
        try:
            q = chat_histories[-1][1]
        except Exception:
            q = message
        sqlhandler = get_sql_handler_from_db(space_id=str(space_id))
        for item in streaming_code_chat(
            message=q,
            chat_histories=[],
            max_loop=max_loop,
            space_id=space_id,
            init_with_retrieval=False,
            dialect=sqlhandler.language if sqlhandler else "clickhouse",
        ):
            yield item


@response_dump_json
def streaming_chatbot_da(
    message: str,
    chat_histories: tp.List[tp.Tuple[str, str]] = [],
    max_loop=3,
    agent_state: tp.Optional[AgentState] = None,
    space_id=str(None),
):
    if not agent_state:
        agent_state = AgentState()
    message = message.strip()
    yield agent_state.model_dump()
    if agent_state.state == "PLANNING":
        query_plan_list = []
        for item in streaming_chatda(
            message=message,
            chat_histories=chat_histories,
            space_id=space_id,
            init_with_retrieval=True,
        ):
            yield item
            if r := item.get("metadata", {}).get("response"):
                query_plan_list.append(str(r))
        yield {"state": "PLANNING", "metadata": {"response": "\n\n"}}


@response_dump_json
def streaming_chatbot_dbt(
    message: str,
    chat_histories: tp.List[tp.Tuple[str, str]] = [],
    max_loop=3,
    agent_state: tp.Optional[AgentState] = None,
    space_id=str(None),
):
    if not agent_state:
        agent_state = AgentState()
    message = message.strip()
    yield agent_state.model_dump()
    if agent_state.state == "PLANNING":
        query_plan_list = []
        for item in streaming_chatdbt(
            message=message,
            chat_histories=chat_histories,
            space_id=space_id,
            init_with_retrieval=True,
        ):
            yield item
            if r := item.get("metadata", {}).get("response"):
                query_plan_list.append(str(r))
        yield {"state": "PLANNING", "metadata": {"response": "\n\n"}}


if __name__ == "__main__":

    logging.basicConfig(level=logging.WARNING)
    import asyncio

    if sys.version_info < (3, 11, 0):
        import taskgroup, exceptiongroup

        asyncio.TaskGroup = taskgroup.TaskGroup
        asyncio.ExceptionGroup = exceptiongroup.ExceptionGroup

    class CliClient:
        def __init__(self):
            self.tg = None
            self.out_queue = None
            self.chat_history = None

        async def run(self):
            try:
                async with (asyncio.TaskGroup() as tg,):
                    self.tg: taskgroup.TaskGroup = tg
                    self.chat_history = []
                    self.out_queue = asyncio.Queue(maxsize=5)

                    send_text_task = tg.create_task(self.send_text())
                    tg.create_task(self.receive_text())

                    await send_text_task
                    raise asyncio.CancelledError("User requested exit")

            except asyncio.CancelledError:
                pass
            except asyncio.ExceptionGroup as EG:
                logging.warning(EG)

        async def send_text(self):
            while True:
                text = await asyncio.to_thread(
                    input,
                    "message > ",
                )
                if text.lower() == "q":
                    break
                elif text:
                    answer = ""
                    try:
                        for item in streaming_chatbot_da(
                            message=text,
                            chat_histories=self.chat_history,
                            space_id="KB_8",
                        ):
                            if (
                                r := json.loads(item.decode())
                                .get("metadata", {})
                                .get("response", "")
                            ):
                                await self.out_queue.put(r)
                                answer += str(r)
                    except KeyboardInterrupt:
                        while not self.out_queue.empty():
                            self.out_queue.get_nowait()
                    self.chat_history.append((text, answer))

        async def receive_text(self):
            while True:
                msg = await self.out_queue.get()
                print(msg, end="")

    main = CliClient()
    asyncio.run(main.run())
