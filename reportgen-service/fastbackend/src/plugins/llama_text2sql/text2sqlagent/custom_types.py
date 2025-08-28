from pydantic import BaseModel
import typing as tp


class AgentState(BaseModel):
    state: tp.Literal["PLANNING", "CODING"] = "PLANNING"
    metadata: tp.Dict = {}

    def progress(self):
        next_state = {"PLANNING": "CODING", "CODING": "PLANNING"}
        self.state = next_state[self.state]


class ChatResult(BaseModel):
    response: str
    context: tp.List[str] = []
