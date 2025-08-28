from .utils.custom_types import (
    UserSpaceMixin,
    FollowUpQuestionsRequest,
    FollowUpQuestionsResponse,
)
from .worker import celery, chat_task
from fastapi.middleware.cors import CORSMiddleware
import typing as tp
from pydantic import BaseModel, create_model, Field
from fastapi.responses import StreamingResponse
from fastapi import FastAPI, APIRouter
import sys
from argparse import ArgumentParser
import logging
import asyncio
from .settings import ChatSettings
from .chat import (
    APIChatResponse,
    question_and_answer,
    streaming_question_and_answer,
    regen,
    streaming_regen,
)
from contextlib import asynccontextmanager

for handler in logging.root.handlers[:]:
    logging.root.removeHandler(handler)
logger = logging.getLogger(__name__)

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
logging.getLogger("pymongo").setLevel(logging.INFO)


@asynccontextmanager
async def lifespan(app: FastAPI):
    from .worker import celery, chat_task
    import llama_index

    yield


app = FastAPI(lifespan=lifespan)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class BasicModel(BaseModel):
    @classmethod
    def with_fields(cls, model_name, **field_definitions):
        return create_model(model_name, __base__=cls, **field_definitions)


class BasicChatRequest(BasicModel, UserSpaceMixin):
    query: str = Field(
        default="",
        description="user query",
        json_schema_extra={"_hidden_from_setting": True},
    )


ChatRequest = BasicChatRequest.with_fields(
    model_name="ChatRequest", **{k: v for k, v in ChatSettings.component_dict.items()}
)

RegenRequest = BasicChatRequest.with_fields(
    model_name="RegenRequest",
    **{k: v for k, v in ChatSettings.component_dict.items()},
    nodes=(
        tp.List[tp.Dict],
        Field(default=[], json_schema_extra={"_hidden_from_setting": True}),
    ),
    nodes_mask=(
        tp.List[bool],
        Field(default=[], json_schema_extra={"_hidden_from_setting": True}),
    ),
)


@app.post("/chat")
async def root(request: "ChatRequest") -> APIChatResponse:  # pyright: ignore
    response = question_and_answer(request.model_dump())
    return response


@app.post("/v1/stream/chat")
async def root(request: "ChatRequest") -> StreamingResponse:  # pyright: ignore
    response = streaming_question_and_answer(request.model_dump())
    return StreamingResponse(response)


@app.post("/regen")
async def root(request: "RegenRequest") -> APIChatResponse:  # pyright: ignore
    assert not request.nodes_mask or len(request.nodes_mask) == len(request.nodes)
    response = regen(request.model_dump())
    return response


@app.post("/v1/stream/regen")
async def root(request: "RegenRequest") -> StreamingResponse:  # pyright: ignore
    data = request.model_dump()
    response = streaming_regen(data)
    return StreamingResponse(response)


SettingAttributeRequest = BasicModel.with_fields(
    model_name="SettingAttributeRequest",
    **{k: v for k, v in ChatSettings.component_dict.items()},
)


@app.post("/v1/task/chat")
async def submit_task_chat(request: "ChatRequest"):  # pyright: ignore
    task = chat_task.delay(request.model_dump())
    return {"task_status": "STARTED", "task_id": task.id, "task_result": {}}


@app.get("/v1/task/{task_id}")
def get_status(task_id: str):
    task_result = celery.AsyncResult(task_id)
    result = {
        "task_id": task_id,
        "task_status": task_result.status,
        "task_result": task_result.result,
        "task_traceback": task_result.traceback,
    }
    return result


router = APIRouter(prefix="/v1/config", tags=["config"])


@router.patch("")
async def change_default_settings(req: SettingAttributeRequest):  # pyright: ignore
    settings_dict = req.model_dump()
    return str(ChatSettings().changeDefaultSetting(settings_dict))


@router.get("")
async def get_default_settings():
    settingsInstance = ChatSettings()
    settings_dict = {
        k: getattr(settingsInstance, k, None)
        for k, v in settingsInstance.component_dict.items()
    }
    return settings_dict


async def generate_question(
    llm_chat_func: tp.Callable[[str], tp.Coroutine[tp.Any, tp.Any, str]],
    query: str,
    pydantic_model: tp.Type[FollowUpQuestionsResponse],
    retries=5,
    min_item=3,
):
    error = ""
    response = ""
    while (retries := retries - 1) > 0:
        text_prompt = f"""\
# Graph-Based Next Question Generation  

## Task  
Generate a **list of next questions** in a conversation flow using a **graph-based** approach. The model should infer multiple logical follow-up questions based on previous interactions.  

## Examples  

**Example 1:**  
**Input:**  
User: "What are the benefits of exercise?"  
N = 3  

**Next Questions:**  
["Would you like to focus on strength training, cardio, or flexibility exercises?",  
 "Are you interested in beginner-friendly workout routines?",  
 "Do you want advice on how to stay consistent with exercising?"]  

**Example 2:**  
**Input:**  
User: "Tell me about the IELTS Speaking Task 3."  
N = 2  

**Next Questions:**  
["Do you want tips on structuring your answers for higher scores?",  
 "Would you like to practice with a mock question?"]  

## Expected Output  
- A **list of N relevant follow-up questions**, formatted as `["...", "..."]`.  
- Questions should maintain **logical conversation flow**.  
- Responses should be **diverse but contextually relevant**.  

## Input Format  
- A conversation snippet including:  
  - **User's previous query**  
  - **Number of next questions (N)**  

## Output Format  
A JSON-like **list of N next questions**, e.g.:  
`["question 1", "question 2", "question 3"]`

**Real query:**  
**Input:**  
User: {query}
N = {min_item}

**Next Questions:**  
["Do you want tips on structuring your answers for higher scores?",  
 "Would you like to practice with a mock question?"]  
```"""
        if error:
            text_prompt = (
                f"Failed to parse {pydantic_model.__name__} from completion {response}. Got: {error}\n\n"
                f"{str(error)}\n\n"
            ) + text_prompt
        response = await llm_chat_func(text_prompt)
        if r"```json" in response:
            response = response.replace(r"```json", "").strip().strip(r"```").strip()
        logger.info(str((text_prompt, response)))
        import re

        response = r if (r := re.match(r"\[[^\]]*\]", response).group()) else None
        try:
            return pydantic_model.model_validate_json(response)
        except Exception as e:
            error += "\n\n" + str(e)
    raise Exception(error)


@app.post("/v1/question_generator")
async def question_generator(request: FollowUpQuestionsRequest):
    try:
        llm = ChatSettings._get_llm("", "", {})

        async def llm_chat_func(query: str):
            return str(llm.complete(query))

        if not request.question_history:
            return []
        history_text = (
            "".join([f"- {item}\n" for item in request.question_history[:-1]])
            + "\n\n"
            + f"**Latest user query**:\n {request.question_history[-1]}"
        )
        query = (
            "Based on the provided query history, generate possibly related questions. "
            "The new questions should be of similar topics, especially to the latest query.\n"
            "The output should be a list.\n"
            "Answer in Vietnamese"
            f"{history_text}"
        )
        questions = await generate_question(
            llm_chat_func=llm_chat_func,
            query=query,
            pydantic_model=FollowUpQuestionsResponse,
            min_item=request.question_count,
        )
        questions = FollowUpQuestionsResponse.model_validate(questions.model_dump())[
            : request.question_count
        ]
        return questions
    except Exception as e:
        import traceback

        logger.warning(traceback.format_exc())
        return []


app.include_router(router)
from plugins.file_handling import get_fastapi_router as get_fileapi_router
import plugins.file_handling.worker

app.include_router(get_fileapi_router(plugins.file_handling.worker))
from plugins.llama_text2sql import get_fastapi_router as get_text2sql_router

app.include_router(get_text2sql_router())
from plugins.lida_visualizer import get_fastapi_router as get_visualizer_router

app.include_router(get_visualizer_router())
if __name__ == "__main__":
    parser = ArgumentParser()
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--workers", type=int, default=1)
    args = parser.parse_args()
    import uvicorn

    uvicorn.run(
        "src.main:app",
        loop="auto",
        port=args.port,
        # reload=True,
        host="0.0.0.0",
        workers=args.workers,
        ws_ping_timeout=120,
        ws_ping_interval=120,
    )
