from pydantic import BaseModel, Field
from typing import List, Optional


class ChatResponse(BaseModel):
    nodes: List[dict] = Field(default=[])
    response: str = Field(default="")
    nodes_mask: Optional[List[bool]] = Field(default=None)