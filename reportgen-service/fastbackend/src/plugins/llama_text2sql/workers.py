import dotenv

dotenv.load_dotenv()
from celery import Celery
from celery.app.task import Task
import typing as tp
import os
from celery.exceptions import Ignore
import logging
import pandas as pd
import pydantic
from text2sqlagent import weaviate_handler, agent, sql_connection_management
from lib.sql_handler.utils.parsing import (
    get_all_subtables,
    sqlglot_parse,
)

logger = logging.getLogger(__name__)
celery_broker = os.environ.get("MAIN_CELERY_BROKER_URL", "redis://localhost:6379")
celery_backend = os.environ.get("MAIN_CELERY_RESULT_BACKEND", "redis://localhost:6379")
celery = Celery(
    __name__,
    backend=celery_backend,
    broker=celery_broker,
    broker_connection_retry_on_startup=True,
)


class InsertMetadataRequest(pydantic.BaseModel):
    text: str
    space_id: tp.Optional[str] = "None"


@celery.task(
    name="insert_metadata",
    autoretry_for=(Exception,),
    retry_kwargs={"max_retries": 3},
    bind=True,
)
def insert_metadata(current_task: Task, request: tp.Dict):
    try:
        req = InsertMetadataRequest.model_validate(request)
        retrieval_id = weaviate_handler.ingest_chunk(
            [req.text], space_id=req.space_id
        ).ids[0]
        current_task.update_state(
            state="SUCCESS",
            meta={
                "status": "url processed successfully!",
                "space_id": req.space_id,
                "doc_id": retrieval_id,
            },
        )
    except Exception as e:
        logger.warning(e)
        current_task.update_state(
            state="Failure", meta={"status": str(e), "space_id": req.space_id}
        )
        raise Ignore()


class InsertCodeRequest(pydantic.BaseModel):
    content: str
    label: str
    space_id: tp.Optional[str] = "None"


@celery.task(
    name="insert_single_code",
    autoretry_for=(Exception,),
    retry_kwargs={"max_retries": 3},
    bind=True,
)
def insert_single_code(current_task: Task, request: tp.Dict):
    try:
        req = InsertCodeRequest.model_validate(request)
        if req.label:
            intent = req.label
        else:
            intent = "(not provided)"
        parsed_qa = {}
        sql_connector = sql_connection_management.get_sql_handler_from_db(
            space_id=req.space_id
        )
        for sub_code in sqlglot_parse(req.content, dialect="clickhouse"):
            sub_queries = get_all_subtables(
                sub_code,
                dialect="clickhouse",
                schema=sql_connector.list_table_with_schema().get_sqlglot_mapping_schema(),
            )
            parsed_qa = {
                **parsed_qa,
                **agent.get_sqlcode_intent(
                    original_code=sub_code,
                    devired_tables=sub_queries,
                    original_intent=intent,
                ),
            }

        doc_id = weaviate_handler.ingest_chunk(
            documents=[
                {"text": label, "metadata": {"code": content}}
                for label, content in parsed_qa.items()
            ],
            space_id=req.space_id,
        )
        current_task.update_state(
            state="SUCCESS",
            meta={
                "status": "url processed successfully!",
                "space_id": req.space_id,
                "doc_id": doc_id.ids[0],
            },
        )
    except Exception as e:
        import traceback

        logger.warning(traceback.format_exc())
        current_task.update_state(
            state="Failure",
            meta={"status": str(e), "space_id": request.get("space_id")},
        )
        raise Ignore()
