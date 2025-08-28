import base64
from celery import Celery, group
from celery.result import allow_join_result

from celery.app.task import Task
import typing as tp
from file_handling.utils.crawl import fetch_page_content
from file_handling.custom_types import FileInputRequest, UploadFromUrlRequest
import os
import textract
from file_handling.utils import (
    guess_filetype,
    pdfbytestream_to_base64_images,
    slugify,
    is_image,
    is_sheet,
)
from file_handling.utils.retries import retrying
import tempfile
import io
from file_handling.minio_handler import MinioHandler
from file_handling.weaviate_handler import ingest_chunk
import unicodedata
from file_handling.mongo_handler import file_metadata
from file_handling.utils.hashing import hash_string
from celery.exceptions import Ignore
import logging
from file_handling.openai_connector import image_to_markdown
import re

logging.getLogger("pymongo").setLevel(logging.INFO)
celery = None
_handle_pdf_handle_pdfpage_task, ingest_file_task, ingest_url_task = None, None, None
is_initialized=False


def add_tasks(celery_app: Celery):
    global _handle_pdf_handle_pdfpage_task, ingest_file_task, ingest_url_task, celery,is_initialized
    is_initialized=False
    celery = celery_app
    @celery.task(
        name="handle_pdf_handle_pdfpage",
        autoretry_for=(Exception,),
        retry_kwargs={"max_retries": 3},
        bind=True,
    )
    def _handle_pdf_handle_pdfpage_task(
        current_task: Task, taskid: int, image_bytestring: str
    ):
        minio_handler = MinioHandler()
        img_md_name = None
        try:
            img_md = image_to_markdown(base64_img=image_bytestring)
            img = minio_handler.put_object(
                file_name=hash_string(f"page_{taskid+1}.md.txt"),
                file_data=io.BytesIO(img_md.encode("utf-8")),
                content_type="text/plain",
            )
            img_md_name = img.get("file_name")
            img_md_bucket_name = img.get("bucket_name")
            if not img_md_name or not img_md_bucket_name:
                raise Exception("Encode image error")
            img["content"] = img_md
            return img
        except Exception as e:
            if img_md_name:
                minio_handler.delete_object(img_md_name)
            raise e

    def _handle_pdf(
        current_task: Task,
        request: FileInputRequest,
        extra_metadata: tp.Dict = {},
        **kwargs,
    ):

        minio_handler = MinioHandler()
        pdf_stream = io.BytesIO(request.data)
        base64_img_list = pdfbytestream_to_base64_images(pdf_stream)
        file_name = hash_string(request.filename)
        data_file = retrying(minio_handler.put_object)(
            file_name=file_name,
            file_data=pdf_stream,
            content_type=request.content_type,
        )
        uploaded_filename = data_file.get("file_name")
        uploaded_bucketname = data_file.get("bucket_name")
        if not uploaded_filename:
            raise Exception("No pdf file was uploaded")
        if not uploaded_bucketname:
            raise Exception("Internal Storage Error")

        current_task.update_state(
            state="PROGRESS",
            meta={
                "status": f"saved to {uploaded_filename}, parsing input file...",
                "space_id": str(request.space_id),
            },
        )

        try:
            tasks = []
            for i, item in enumerate(base64_img_list):
                t = _handle_pdf_handle_pdfpage_task.s(taskid=i, image_bytestring=item)
                tasks.append(t)
            task_group = group(*tasks)
            result = task_group.apply_async()
            with allow_join_result():
                file_contents = result.get()
        except Exception as e:
            import traceback

            print(traceback.format_exc())
            minio_handler.delete_folder(uploaded_filename)
            raise e
        ragids = ingest_chunk(
            text=[item["content"] for item in file_contents],
            space_id=str(request.space_id),
        ).ids
        metadata = {
            **extra_metadata,
            "filename": request.filename,
            "s3_bucket": uploaded_bucketname,
            "s3_object": uploaded_filename,
            "content_type": request.content_type,
            "pages": [
                {
                    "custom_id": id,
                    "s3_bucket": item["bucket_name"],
                    "s3_object": item["file_name"],
                }
                for item, id in zip(file_contents, ragids)
            ],
            "space_id": str(request.space_id),
        }
        doc_id = retrying(file_metadata.create_document)(metadata)
        current_task.update_state(
            state="PROGRESS",
            meta={
                "status": "file processed successfully!",
                "space_id": str(request.space_id),
            },
        )
        return metadata

    def _handle_text_file(
        current_task: Task,
        request: FileInputRequest,
        extension: str,
        extra_metadata: tp.Dict = {},
        **kwargs,
    ):
        with tempfile.NamedTemporaryFile(delete=True) as temp:
            temp.write(request.data)
            temp.flush()
            text_raw = textract.process(temp.name, extension=extension)
            if not text_raw.decode("utf-8"):
                raise Exception(f"Cannot ")
            file_text = unicodedata.normalize("NFKD", text_raw.decode("utf-8"))
            if not file_text:
                raise Exception(f"Cannot parse text content {request.filename}")
        minio_handler = MinioHandler()
        file_name = hash_string(request.filename)
        data_file = retrying(minio_handler.put_object)(
            file_name=file_name,
            file_data=io.BytesIO(request.data),
            content_type=request.content_type,
        )
        uploaded_filename = data_file.get("file_name")
        uploaded_bucketname = data_file.get("bucket_name")
        if not uploaded_filename:
            raise Exception("No pdf file was uploaded")
        if not uploaded_bucketname:
            raise Exception("Internal Storage Error")

        current_task.update_state(
            state="PROGRESS",
            meta={
                "status": f"saved to {uploaded_filename}, parsing input file...",
                "space_id": str(request.space_id),
            },
        )
        pages=[]
        for item in file_text.split("\n\n"):
            if not (item:=item.strip()):
                continue
            lightragid = ingest_chunk([item], space_id=str(request.space_id)).ids[0]
            pages.append({"custom_id": lightragid, "text": item})
        metadata = {
            **extra_metadata,
            "filename": request.filename,
            "original_url": request.original_url,
            "content_type": request.content_type,
            "s3_bucket": uploaded_bucketname,
            "s3_object": uploaded_filename,
            "pages": pages,
            "space_id": str(request.space_id),
        }
        doc_id = retrying(file_metadata.create_document)(metadata)
        current_task.update_state(
            state="PROGRESS",
            meta={
                "status": "file processed successfully!",
                "space_id": str(request.space_id),
            },
        )
        return metadata

    import pandas as pd

    def _handle_sheet(
        current_task: Task,
        request: FileInputRequest,
        extension: str,
        extra_metadata: tp.Dict = {},
        **kwargs,
    ):
        file_texts = []
        SPACES = re.compile(r"\s+")
        if extension == "csv":
            df = pd.read_csv(io.BytesIO(request.data))
            file_texts.append(SPACES.sub(" ", df.to_markdown()))
        else:
            for df in pd.read_excel(io.BytesIO(request.data), sheet_name=None).values():
                file_texts.append(SPACES.sub(" ", df.to_markdown()))
        minio_handler = MinioHandler()
        file_name = hash_string(request.filename)
        data_file = retrying(minio_handler.put_object)(
            file_name=file_name,
            file_data=io.BytesIO(request.data),
            content_type=request.content_type,
        )
        uploaded_filename = data_file.get("file_name")
        uploaded_bucketname = data_file.get("bucket_name")
        if not uploaded_filename:
            raise Exception("No pdf file was uploaded")
        if not uploaded_bucketname:
            raise Exception("Internal Storage Error")

        current_task.update_state(
            state="PROGRESS",
            meta={
                "status": f"saved to {uploaded_filename}, parsing input file...",
                "space_id": str(request.space_id),
            },
        )

        lightragids = ingest_chunk(file_texts, space_id=str(request.space_id)).ids[0]
        metadata = {
            **extra_metadata,
            "filename": request.filename,
            "original_url": request.original_url,
            "content_type": request.content_type,
            "s3_bucket": uploaded_bucketname,
            "s3_object": uploaded_filename,
            "pages": [
                {"custom_id": lightragid, "text": file_text}
                for lightragid, file_text in zip(lightragids, file_texts)
            ],
            "space_id": str(request.space_id),
        }
        doc_id = retrying(file_metadata.create_document)(metadata)
        current_task.update_state(
            state="PROGRESS",
            meta={
                "status": "file processed successfully!",
                "space_id": str(request.space_id),
            },
        )
        return metadata

    def get_handler(extension: str):
        if extension == "pdf":
            return _handle_pdf
        elif is_image(extension=extension):
            raise NotImplementedError("Image is not yet supported.")
        elif is_sheet(extension=extension):
            return _handle_sheet
        else:
            return _handle_text_file

    @celery.task(
        name="ingest_file",
        autoretry_for=(Exception,),
        retry_kwargs={"max_retries": 3},
        bind=True,
    )
    def ingest_file_task(current_task: Task, file_dict: tp.Dict):
        try:
            request = FileInputRequest.model_validate(file_dict)
            current_task.update_state(
                state="PROGRESS",
                meta={
                    "status": "uploading file to server...",
                    "space_id": str(request.space_id),
                },
            )
            extension = guess_filetype(
                filename=request.filename, content_type=request.content_type
            )
            # request.filename = slugify(request.filename)
            metadata = get_handler(extension=extension)(
                current_task=current_task, request=request, extension=extension
            )
            current_task.update_state(
                state="SUCCESS",
                meta={
                    "status": "file processed successfully!",
                    "space_id": str(request.space_id),
                    "metadata": metadata,
                },
            )
        except Exception as e:
            current_task.update_state(
                state="Failure",
                meta={"status": str(e), "space_id": str(request.space_id)},
            )
            raise Ignore()

    @celery.task(
        name="ingest_url",
        autoretry_for=(Exception,),
        retry_kwargs={"max_retries": 3},
        bind=True,
    )
    def ingest_url_task(current_task: Task, file_dict: tp.Dict):
        try:
            request = UploadFromUrlRequest.model_validate(file_dict)
            request.url = request.url.strip()
            result = fetch_page_content(request.url)
            file_req = FileInputRequest(
                data=result.content.encode(),
                filename=request.url + ".txt",
                content_type=result.content_type,
                original_url=request.url,
                space_id=str(request.space_id),
            )
            extension = guess_filetype(
                filename=file_req.filename, content_type=file_req.content_type
            )
            metadata = get_handler(extension=extension)(
                current_task=current_task,
                request=request,
                extension=extension,
                extra_metadata={"original_url": request.url},
            )

            current_task.update_state(
                state="SUCCESS",
                meta={
                    "status": "url processed successfully!",
                    "space_id": str(request.space_id),
                    "metadata": metadata,
                },
            )
        except Exception as e:
            current_task.update_state(
                state="Failure",
                meta={"status": str(e), "space_id": str(request.space_id)},
            )
            raise Ignore()
    is_initialized=True

if __name__ == "__main__":
    logger = logging.getLogger(__name__)
    celery_broker = os.environ.get(
        "PARSEAPI_CELERY_BROKER_URL", "redis://localhost:6379"
    )
    celery_backend = os.environ.get(
        "PARSEAPI_CELERY_RESULT_BACKEND", "redis://localhost:6379"
    )
    celery = Celery(__name__, backend=celery_backend, broker=celery_broker)
    add_tasks(celery_app=celery)
