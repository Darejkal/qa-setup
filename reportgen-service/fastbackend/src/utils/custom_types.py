from pydantic import BaseModel,Field,RootModel
import typing as tp


class UserSpaceMixin(BaseModel):
    space_id: tp.Optional[str] = None

class LLMParamMixin(BaseModel):
    class Config:
        extra = "ignore"
    model: str = Field(default="gpt-4o-mini")

class FollowUpQuestionsRequest(LLMParamMixin):
    question_history: tp.List[str] = Field(default=[])
    question_count: int = Field(default=3, gt=0)


class FollowUpQuestionsResponse(RootModel):
    root: tp.List[str]

    def __iter__(self):
        return iter(self.root)

    def __getitem__(self, item):
        return self.root[item]
