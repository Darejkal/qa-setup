import base64
import re
import unicodedata
from .constant import MIME,IMAGE_MIME, SHEET_MIME
import pathlib
import typing as tp
from .pdf_processing import pdfbytestream_to_base64_images


def guess_filetype(filename: str, content_type: str):
    extension = MIME.get(content_type, None)
    if not extension:
        extension = pathlib.Path(filename).suffix
        extension = extension.strip().lower() if extension else None
    return extension

def is_image(extension: str):
    return extension in IMAGE_MIME.values()


def is_sheet(extension: str):
    return extension in SHEET_MIME.values()

def slugify(value, allow_dots=True, allow_unicode=True):
    value = str(value)
    if allow_unicode:
        value = unicodedata.normalize("NFKC", value)
    else:
        value = (
            unicodedata.normalize("NFKD", value)
            .encode("ascii", "ignore")
            .decode("ascii")
        )
    if allow_dots:
        value = re.sub(r"[^\w\s\.-]", "", value.lower())
    else:
        value = re.sub(r"[^\w\s-]", "", value.lower())
    return re.sub(r"[-\s]+", "-", value).strip("-_")
