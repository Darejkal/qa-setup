from pydantic import BaseModel, Field
from typing import List


class FollowUpQuestionsRequest(BaseModel):
    model: str = Field(default="gpt-4o-mini")
    question_history: List[str] = Field(default=[])
    question_count: int = Field(default=3)