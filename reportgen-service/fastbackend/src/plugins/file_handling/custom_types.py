from pydantic import BaseModel, Field
import typing as tp


class UserSpaceMixin(BaseModel):
    class Config:
        extra = "ignore"

    space_id: tp.Optional[str] = "None"


class UploadFileResponse(UserSpaceMixin):
    task_status: str
    task_id: str
    task_result: tp.Dict


class DeleteFileRequest(UserSpaceMixin):
    filename: str


class DeleteFileResponse(BaseModel):
    filename: str
    error: tp.Optional[str] = None


class DownloadFileRequest(UserSpaceMixin):
    filepath: str = Field(
        description="The relative path to the file", min_length=1, max_length=500
    )


class DownloadPdfRequest(UserSpaceMixin):
    filename: str = Field(
        description="The name of the original pdf", min_length=1, max_length=500
    )


class DownloadImageRequest(UserSpaceMixin):
    filename: str = Field(
        description="The name of the original pdf", min_length=1, max_length=500
    )
    page: int = Field(description="The page number, starting from 1.", gt=0)


class ListFileResponse(BaseModel):
    files: tp.List[str]


class ListFileAndUrlResponse(BaseModel):
    files: tp.List[str]
    urls: tp.List[str]


class FileInputRequest(UserSpaceMixin):
    data: bytes
    filename: str
    content_type: str
    original_url: tp.Optional[str] = None


class UploadFromUrlRequest(UserSpaceMixin):
    url: str
