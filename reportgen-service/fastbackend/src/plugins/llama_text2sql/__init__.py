import sys
import os

sys.path.append(os.path.dirname(__file__))
import logging

logging.basicConfig(level="INFO")
logger = logging.getLogger(__name__)
import dotenv

# For testing outside container
env_path = os.path.join(os.path.dirname(__file__), ".env")
if os.path.exists(env_path):
    dotenv.load_dotenv(env_path)

import typing as tp
from text2sqlagent.custom_types import AgentState
from text2sqlagent.agent import (
    streaming_chatbot,
    streaming_chatbot_da,
    streaming_chatbot_dbt,
)

import pydantic


class OpenAIMessage(pydantic.BaseModel):
    role: str
    message: str


class UserSpaceMixin(pydantic.BaseModel):
    space_id: tp.Optional[str] = "None"


class BasicModel(pydantic.BaseModel):
    @classmethod
    def with_fields(cls, model_name, **field_definitions):
        return pydantic.create_model(model_name, __base__=cls, **field_definitions)


class Text2SQLChat(BasicModel, UserSpaceMixin):
    query: str = pydantic.Field(
        default="",
        description="user query",
        json_schema_extra={"_hidden_from_setting": True},
    )
    agent_state: AgentState = pydantic.Field(default_factory=AgentState)
    chat_history: tp.List[tp.Tuple[str, str]] = []
    is_generate_sql: bool = False


class InsertFaqRequest(pydantic.BaseModel):
    content: str
    label: str
    space_id: tp.Optional[str] = "None"


class Text2SQLResponse(pydantic.BaseModel):
    chat_history: tp.List[OpenAIMessage] = []
    response: str
    can_generate_sql: bool = True


class RegisterKBHandlerRequest(UserSpaceMixin):
    provider: str = pydantic.Field(
        description="Supported or installed db connection handling provider"
    )
    space_id:str
    connection_metadata: tp.Dict[str, tp.Any]


class ExecuteSQLRequest(UserSpaceMixin):
    sql: str


from fastapi import APIRouter


def get_fastapi_router():
    from fastapi import APIRouter, HTTPException
    from fastapi.responses import StreamingResponse
    from lib import sql_handler
    from text2sqlagent import sql_connection_management

    router = APIRouter(prefix="/v1/text2sql", tags=["text2sql"])
    sql_handler_router = APIRouter(
        prefix="/sql_handler", tags=["sql_handler", "unsafe"]
    )

    @sql_handler_router.get("/list_providers")
    def list_supported_providers():
        return sql_handler.list_supported_providers()

    @sql_handler_router.post("/register")
    def register_kb_handlers(req: RegisterKBHandlerRequest):
        request_dict = req.model_dump()
        request_dict.pop("space_id", None)
        try:
            return sql_connection_management.upsert_userconnection(
                space_id=req.space_id,
                document=request_dict,
                is_validate_connection=True,
            )
        except sql_connection_management.ConnectionValidationException as e:
            raise HTTPException(
                500,
                f"Cannot make a READ connection using provided information. Ensure that connection has READ access to database and READ access to tables providing schema informations. ALso, DB must be reachable from the source service. -An \n{e}",
            )

    @sql_handler_router.get("/get/{space_id}", response_model_exclude_none=True)
    def get_kb_handlers(space_id: str):
        return sql_connection_management.find_userconnection(space_id=space_id)

    @sql_handler_router.post(
        "/execute",
        description="Execute sql unsafely. Do not assume any forms of measures taken against UPDATEs in query or any XSS.",
    )
    def execute_sql(req: ExecuteSQLRequest):
        return sql_connection_management.get_sql_handler_from_db(
            space_id=req.space_id
        ).execute(req.sql)

    @router.post("/stream/chat")
    def streaming_chat(req: Text2SQLChat):
        request: tp.Dict = req.model_dump()
        message = request.pop("query")
        request.pop("agent_state")
        agent_state: AgentState = req.agent_state
        request.pop("chat_history")
        chat_history = req.chat_history
        space_id = request.get("space_id")
        if req.is_generate_sql:
            agent_state.progress()
        bot_response = streaming_chatbot(
            message,
            chat_histories=chat_history,
            agent_state=agent_state,
            space_id=space_id,
        )
        return StreamingResponse(bot_response)

    @router.post("/stream/chatda")
    def streaming_chatda(req: Text2SQLChat):
        if hasattr(req, "is_generate_sql") and req.is_generate_sql == True:
            raise Exception("is_generate_sql")
        request: tp.Dict = req.model_dump()
        message = request.pop("query")
        request.pop("agent_state")
        agent_state: AgentState = req.agent_state
        request.pop("chat_history")
        chat_history = req.chat_history
        space_id = request.get("space_id")
        bot_response = streaming_chatbot_da(
            message,
            chat_histories=chat_history,
            agent_state=agent_state,
            space_id=space_id,
        )
        return StreamingResponse(bot_response)

    @router.post("/stream/chatdbt")
    def streaming_chatdbt(req: Text2SQLChat):
        if hasattr(req, "is_generate_sql") and req.is_generate_sql == True:
            raise Exception("is_generate_sql")
        request: tp.Dict = req.model_dump()
        message = request.pop("query")
        request.pop("agent_state")
        agent_state: AgentState = req.agent_state
        request.pop("chat_history")
        chat_history = req.chat_history
        space_id = request.get("space_id")
        bot_response = streaming_chatbot_dbt(
            message,
            chat_histories=chat_history,
            agent_state=agent_state,
            space_id=space_id,
        )
        return StreamingResponse(bot_response)

    from text2sqlagent import weaviate_handler

    @router.post("/ingest_faq")
    def ingest_faq(req: InsertFaqRequest):
        req = InsertFaqRequest.model_validate(req)
        if req.label:
            intent = req.label
            code = req.content
        else:
            intent = req.content
            code = ""

        doc_id = weaviate_handler.ingest_chunk(
            documents=[{"text": intent, "metadata": {"code": code}}],
            space_id=req.space_id,
        )
        return doc_id

    router.include_router(sql_handler_router)
    return router
