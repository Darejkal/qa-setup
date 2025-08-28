import base64
import typing as tp
import fitz
from PIL import Image
import io
import os
import tempfile


def pdfbytestream_to_base64_images(
    file_stream: io.BytesIO, zoom_x=2.0, zoom_y=2.0
) -> tp.List[str]:
    pdf_document = fitz.open(stream=file_stream, filetype="pdf")
    images: tp.List[Image.Image] = []
    for page_num in range(len(pdf_document)):
        page = pdf_document.load_page(page_num)
        mat = fitz.Matrix(zoom_x, zoom_y)
        pix = page.get_pixmap(matrix=mat)
        img = Image.open(io.BytesIO(pix.tobytes("png")))
        images.append(img)
    image_base64s = []
    for image in images:
        buffered = io.BytesIO()
        image.save(buffered, format="PNG")
        image_bytes = buffered.getvalue()
        image_base64s.append(base64.b64encode(image_bytes).decode("utf-8"))
    return image_base64s
