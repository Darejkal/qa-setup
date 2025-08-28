import os
from bson.objectid import ObjectId
from pydantic import BaseModel, AnyHttpUrl
from pydantic_core import core_schema
import pydantic
import typing as tp
import json
from pymongo import MongoClient
from lib.sql_handler import get_sql_handler_class, _deprecated_sql_handler

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
client = MongoClient(MONGO_URI)
db = client["sqlagentdb"]
collection = db["sql_connection"]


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


class UserConnectionModel(BaseModel):
    class Config:
        extra = "ignore"

    id: tp.Optional[MongoId] = pydantic.Field(default=None, alias="_id")
    space_id: str = "None"
    provider: str
    connection_metadata: tp.Dict[str, tp.Any]


class ConnectionValidationException(Exception):
    pass


def upsert_userconnection(
    space_id: str, document: dict, is_validate_connection: bool = True
) -> bool:
    userconn = UserConnectionModel.model_validate({**document,"space_id":space_id})
    if is_validate_connection:
        try:
            get_sql_handler_class(
                provider=userconn.provider,
            )(**userconn.connection_metadata).list_table()
        except Exception as e:
            raise ConnectionValidationException(str(e))
    result = collection.update_one(
        {"space_id": space_id}, {"$set": userconn.model_dump()}, upsert=True
    )
    return result.did_upsert


def find_userconnection(space_id: str):
    space_id = str(space_id)
    document = collection.find_one({"space_id": space_id})
    if document:
        document = UserConnectionModel.model_validate(document)
        document.id = None
    else:
        document = None
    return document


_fallback_sql_conn_string = os.environ.get("FALLBACK_SQL_CONNECTION_STRING", None)


def get_sql_handler_from_db(space_id: str):
    if document := find_userconnection(space_id=space_id):
        if handler_cls := get_sql_handler_class(provider=document.provider):
            return handler_cls(**document.connection_metadata)
    return _deprecated_sql_handler(_fallback_sql_conn_string)
