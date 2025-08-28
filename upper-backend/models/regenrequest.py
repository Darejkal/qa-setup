from pydantic import BaseModel, Field
from typing import List, Optional


class RegenRequest(BaseModel):
    more_context: List[str] = Field(default=None, description='more context', json_schema_extra={'_hidden_from_setting':True})
    query: str = Field(default="", description='user query', json_schema_extra={'_hidden_from_setting':True})
    nodes: List[dict] = Field(default=[])
    nodes_mask: List[bool] = Field(default=[])