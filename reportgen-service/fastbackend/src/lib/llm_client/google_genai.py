from llama_index.llms.google_genai import GoogleGenAI
from typing import Any, Callable, Dict, Optional, Sequence, List, Union
from pydantic import Field, PrivateAttr

class StatedGoogleGenAI(GoogleGenAI):
    generate_kwargs: Dict[str, Any] = Field(
        default_factory=dict, description="Kwargs used for generation."
    )

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)

    def chat(self, *args, **kwargs):
        merged_kwargs = self._preprocess_gen_kwargs({**kwargs, **self.generate_kwargs})
        return super(StatedGoogleGenAI, self).chat(*args, **merged_kwargs)

    def stream_chat(self, *args, **kwargs):
        merged_kwargs = self._preprocess_gen_kwargs({**kwargs, **self.generate_kwargs})
        return super(StatedGoogleGenAI, self).stream_chat(*args, **merged_kwargs)

    async def achat(self, *args, **kwargs):
        merged_kwargs = self._preprocess_gen_kwargs({**kwargs, **self.generate_kwargs})
        return await super(StatedGoogleGenAI, self).achat(*args, **merged_kwargs)

    def complete(self, *args, **kwargs):
        merged_kwargs = self._preprocess_gen_kwargs({**kwargs, **self.generate_kwargs})
        return super(StatedGoogleGenAI, self).complete(*args, **merged_kwargs)

    def stream_complete(self, *args, **kwargs):
        merged_kwargs = self._preprocess_gen_kwargs({**kwargs, **self.generate_kwargs})
        return super(StatedGoogleGenAI, self).stream_complete(*args, **merged_kwargs)

    def stream(self, *args, **kwargs):
        merged_kwargs = self._preprocess_gen_kwargs({**kwargs, **self.generate_kwargs})
        return super(StatedGoogleGenAI, self).stream(*args, **merged_kwargs)

    async def acomplete(self, *args, **kwargs):
        merged_kwargs = self._preprocess_gen_kwargs({**kwargs, **self.generate_kwargs})
        return await super(StatedGoogleGenAI, self).acomplete(*args, **merged_kwargs)