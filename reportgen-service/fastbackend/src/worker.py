from celery import Celery
from celery.app.task import Task
import typing as tp
import os
from .chat import _streaming_question_and_answer
import traceback
from plugins.file_handling.worker import add_tasks as add_file_tasks

celery_broker = os.environ.get("CHAT_CELERY_BROKER_URL", "redis://localhost:6379/0")
celery_backend = os.environ.get(
    "CHAT_CELERY_RESULT_BACKEND", "redis://localhost:6379/0"
)
celery = Celery(__name__, backend=celery_backend, broker=celery_broker)
add_file_tasks(celery)


@celery.task(
    name="chat_task",
    autoretry_for=(Exception,),
    retry_kwargs={"max_retries": 3},
    bind=True,
)
def chat_task(current_task: Task, data: tp.Dict):
    try:
        result = {}
        for item in _streaming_question_and_answer(data):
            for k, v in item.items():
                if k == "generate":
                    result["response"] = result.get("response", "") + v
                else:
                    result[k] = v
            current_task.update_state(state="PROGRESS", meta=result)
        current_task.update_state(state="SUCCESS", meta=result)
    except Exception:
        raise Exception(traceback.format_exc())
