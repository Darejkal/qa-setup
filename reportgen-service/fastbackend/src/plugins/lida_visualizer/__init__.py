from .lida_visualizer import visualize_from_dict
import types
from fastapi import APIRouter
from pydantic import BaseModel, Field
import typing as tp


class VisualizeRequest(BaseModel):
    data: tp.List[tp.Dict[str, tp.Any]] = Field(description="tabular data")


def get_fastapi_router():
    router = APIRouter(tags=["visualizer"], prefix="/visualize")

    @router.post("/v1/visualize")
    def visualize(request: VisualizeRequest):
        return visualize_from_dict(request.data)

    return router
