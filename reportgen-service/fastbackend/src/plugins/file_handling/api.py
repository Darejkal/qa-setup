from contextlib import asynccontextmanager
import sys
from file_handling.weaviate_handler import delete_chunk
from file_handling.utils.retries import retrying
from contextlib import asynccontextmanager
import os
import typing as tp
from fastapi.responses import JSONResponse
from file_handling.minio_handler import MinioHandler
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from fastapi import File, UploadFile, HTTPException
from io import BytesIO
from fastapi import FastAPI, APIRouter
import uvicorn
import logging
from file_handling.mongo_handler import file_metadata
from file_handling.custom_types import *
import asyncio
import types
logging.basicConfig(
    level=logging.WARNING,
    format=(
        "%(process)d |"
        "%(filename)s: "
        "%(levelname)s: "
        "%(funcName)s(): "
        "%(lineno)d:\t"
        "%(message)s"
    ),
)

logger = logging.getLogger(__name__)


def get_fastapi_router(file_worker:types.ModuleType):
    @asynccontextmanager
    async def lifespan(app: FastAPI):
        while not file_worker.is_initialized:
            logger.warning("wait")
            await asyncio.sleep(1)
        yield
    router = APIRouter(tags=["file_handling"],prefix="/file",lifespan=lifespan)
    # @router.get("/healthcheck", tags=[""])
    # def get():
    #     return {"status": "ok","ingest_file_task":str(file_worker.ingest_file_task)}


    @router.post("/v2/upload", response_model=UploadFileResponse)
    async def upload_file(file: UploadFile = File(...), space_id: str = "None"):
        file.filename = os.path.basename(file.filename)
        task = file_worker.ingest_file_task.delay(
            file_dict=FileInputRequest(
                data=file.file.read(),
                filename=file.filename,
                content_type=file.content_type,
                space_id=space_id,
            ).model_dump()
        )
        return {
            "task_status": "STARTED",
            "task_id": task.id,
            "task_result": {},
            "space_id": space_id,
        }


    @router.post("/v2/upload_from_url", response_model=UploadFileResponse)
    async def upload_link(request: UploadFromUrlRequest):
        task = file_worker.ingest_url_task.delay(request.model_dump())
        return {
            "task_status": "STARTED",
            "task_id": task.id,
            "task_result": {},
            "space_id": request.space_id,
        }


    @router.post("/v2/delete", response_model=DeleteFileResponse)
    def delete_file(req: DeleteFileRequest):
        document = file_metadata.find_document_by_name(
            filename=req.filename, space_id=req.space_id
        )
        if not document:
            return {"filename": req.filename, "errors": "Document not found"}

        def _del():
            minio_handler = MinioHandler(bucket_name=document.s3_bucket)
            try:
                minio_handler.delete_object(objectName=document.s3_object)
            except Exception as e:
                import traceback

                logger.warning(traceback.format_exc())
            for item in document.pages:
                logger.info(item)
                if (b := item.s3_bucket) and (o := item.s3_object):
                    try:
                        MinioHandler(bucket_name=b).delete_object(o)
                    except Exception as e:
                        import traceback

                        logger.warning(traceback.format_exc())
                if item.custom_id:
                    try:
                        delete_chunk(id=item.custom_id, space_id=req.space_id)
                    except Exception as e:
                        import traceback

                        logger.warning(traceback.format_exc())

        try:
            retrying(_del)()
        except Exception as e:
            import traceback

            logger.warning(traceback.format_exc())
        file_metadata.delete_document(doc_id=document.id)
        return {"filename": req.filename}


    @router.get("/v2/file/object/by_doc_id/{doc_id}")
    def get_file_by_page_id(doc_id: str, space_id: str = "None"):
        document = file_metadata.find_document(doc_id, space_id=space_id)
        if not document:
            raise HTTPException(status_code=400, detail="File not exists")
        filepath_hashed = document.s3_object
        minio_client = MinioHandler()
        s3_bucket = document.s3_bucket if document.s3_bucket else minio_client.bucket_name
        if not minio_client.check_file_name_exists(s3_bucket, filepath_hashed):
            raise HTTPException(status_code=400, detail="File not exists")
        file = minio_client.client.get_object(s3_bucket, filepath_hashed).read()
        return StreamingResponse(BytesIO(file))


    @router.get("/v2/file/metadata/by_page_id/{page_id}")
    def get_metadata_by_page_id(page_id: str, space_id: str = "None"):
        document = file_metadata.find_document_by_page_id(
            page_id=page_id, space_id=space_id
        )
        if not document:
            raise HTTPException(status_code=400, detail="File not exists")
        return document


    @router.get("/v2/list", response_model=ListFileAndUrlResponse)
    def list_files_from_minio(
        skip: int = 0, limit: int = 10, space_id: str = "None"
    ) -> ListFileAndUrlResponse:
        limit = min(limit, 200)
        filenames = file_metadata.list_documents_and_urls(
            skip=skip, page_size=limit, space_id=space_id
        )
        result = {"files": [], "urls": []}
        for file in filenames:
            if file.original_url:
                result["urls"].append(file.original_url)
            else:
                result["files"].append(file.filename)
        return result


    @router.get("/v2/task/{task_id}")
    def get_status(task_id: str, space_id: str = "None"):
        task_result = file_worker.celery.AsyncResult(task_id)
        try:
            status = task_result.status.lower()
        except:
            status = ""
        print(task_result.result)
        try:
            task_space_id = getattr(task_result, "result", {}).get("space_id")
        except:
            task_space_id = "None"
        task_space_id = str(task_space_id)
        if space_id != task_space_id and not (
            status == "pending" and task_space_id == "None"
        ):
            raise HTTPException(
                status_code=403,
                detail=f"Wrong space_id id " + space_id + f"  {task_space_id}",
            )
        result = {
            "task_id": task_id,
            "task_status": task_result.status,
            "task_result": task_result.result,
            "task_traceback": task_result.traceback,
        }
        return result
    return router

if __name__ == "__main__":
    from celery import Celery
    import file_handling.worker
    celery_broker = os.environ.get("CHAT_CELERY_BROKER_URL", "redis://localhost:6379/0")
    celery_backend = os.environ.get(
        "CHAT_CELERY_RESULT_BACKEND", "redis://localhost:6379/0"
    )
    celery = Celery(__name__, backend=celery_backend, broker=celery_broker)
    file_handling.worker.add_tasks(celery)
    logger.warning("Starting parse api")
    app = FastAPI(
        title="File API",
        description="File API",
        openapi_url="/openapi.json",
        docs_url="/docs",
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.include_router(get_fastapi_router(file_handling.worker))
    uvicorn.run("main:app", host="0.0.0.0", port=5000, reload=True)
