from pymongo import MongoClient
from bson.objectid import ObjectId
from pydantic import BaseModel, AnyHttpUrl
import pydantic
import typing as tp
from pydantic_core import core_schema
import json
import os

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
client = MongoClient(MONGO_URI)
db = client["filedb"]
collection = db["file_metadata"]

class MongoId:
    @classmethod
    def validate_object_id(cls, v: tp.Any, handler) -> ObjectId:
        if isinstance(v, ObjectId):
            return v

        s = handler(v)
        if ObjectId.is_valid(s):
            return ObjectId(s)
        else:
            raise ValueError("Invalid ObjectId")

    @classmethod
    def __get_pydantic_core_schema__(
        cls, source_type, _handler
    ) -> core_schema.CoreSchema:
        assert source_type is ObjectId or source_type is str or source_type is cls
        return core_schema.no_info_wrap_validator_function(
            cls.validate_object_id,
            core_schema.str_schema(),
            serialization=core_schema.to_string_ser_schema(),
        )

    @classmethod
    def __get_pydantic_json_schema__(
        cls, _core_schema, handler
    ) -> pydantic.json_schema.JsonSchemaValue:
        return handler(core_schema.str_schema())


# Pydantic Models
class Page(BaseModel):
    text: tp.Optional[str] = None
    custom_id: tp.Optional[str] = None
    image_link: tp.Optional[AnyHttpUrl] = None
    s3_bucket: tp.Optional[str] = None
    s3_object: tp.Optional[str] = None


class DocumentModel(BaseModel):
    class Config:
        extra = "ignore"

    id: tp.Optional[MongoId] = pydantic.Field(default=None, alias="_id")
    filename: str
    original_url: tp.Optional[str] = None
    content_type: tp.Optional[str] = None
    s3_bucket: str
    s3_object: str
    pages: tp.Optional[tp.List[Page]] = None
    space_id: str = "None"


def create_document(document: tp.Dict):
    document = DocumentModel.model_validate(document)
    if document.id:
        document.id = None
    document_dict = json.loads(document.model_dump_json())
    result = collection.insert_one(document_dict)
    return str(result.inserted_id)


def find_document(doc_id: str, space_id: tp.Optional[str] = None):
    space_id = str(space_id)
    document = collection.find_one({"_id": ObjectId(doc_id), "space_id": space_id})
    if document:
        document = DocumentModel.model_validate(document)
    else:
        document=None
    return document


def find_document_by_page_id(page_id: str, space_id: tp.Optional[str] = None):
    space_id = str(space_id)
    document = collection.find_one(
        {"pages": {"$elemMatch": {"custom_id": page_id, "space_id": space_id}}})
    if document:
        document = DocumentModel.model_validate(document)
    else:
        document=None
    return document


def find_document_by_name(filename: str, space_id: tp.Optional[str] = None):
    space_id = str(space_id)
    document = collection.find_one({"filename": filename, "space_id": space_id})
    if document:
        document = DocumentModel.model_validate(document)
    else:
        document=None
    return document


def update_document(doc_id: str, update_data: dict) -> bool:
    result = collection.update_one(
        {"_id": ObjectId(doc_id)}, {"$set": update_data})
    return result.modified_count > 0


def delete_document(doc_id: str) -> bool:
    result = collection.delete_one({"_id": ObjectId(doc_id)})
    return result.deleted_count > 0


def list_documents_deprecated(skip: int = None, page_size: int = None, space_id: tp.Optional[str] = None) -> tp.List[str]:
    space_id = str(space_id)
    documents = collection.find({"space_id": space_id}, {
        "filename": 1,
    })
    if skip:
        documents.skip(skip)
    if page_size:
        documents.limit(page_size)
    return [item["filename"] for item in documents]


def list_documents(skip: int = None, page_size: int = None, space_id: tp.Optional[str] = None) -> tp.List[str]:
    space_id = str(space_id)
    documents = collection.find({"space_id": space_id}, {
        "filename": 1,
    })
    if skip:
        documents.skip(skip)
    if page_size:
        documents.limit(page_size)
    return [item["filename"] for item in documents]


class DocAndUrl(BaseModel):
    filename: str
    original_url: tp.Optional[str] = None


def list_documents_and_urls(skip: int = None, page_size: int = None, space_id: tp.Optional[str] = None):
    space_id = str(space_id)
    documents = collection.find({"space_id": space_id}, {
        "filename": 1,
        "original_url": 1,
    })
    if skip:
        documents.skip(skip)
    if page_size:
        documents.limit(page_size)
    return [
        DocAndUrl(
            filename=item["filename"],
            original_url=item["original_url"]
        )
        for item in documents
    ]


if __name__ == "__main__":
    new_document = DocumentModel(
        filename="example.pdf",
        content_type="application/pdf",
        s3_bucket="bucket",
        s3_object="example.pdf",
        pages=[
            Page(
                text="Sample text content",
                image_link="https://s3.amazonaws.com/example/image.jpg",
            )
        ],
    )
    doc_id = create_document(new_document)
    print(f"Document created with ID: {doc_id}")

    retrieved_doc = find_document(doc_id)
    print(f"Retrieved Document: {retrieved_doc}")

    update_status = update_document(
        doc_id, {"content_type": "application/updated-pdf"})
    print(f"Document updated: {update_status}")

    updated_doc = find_document(doc_id)
    print(f"Updated Document: {updated_doc}")

    delete_status = delete_document(doc_id)
    print(f"Document deleted: {delete_status}")

    deleted_doc = find_document(doc_id)
    print(f"Document after deletion: {deleted_doc}")
