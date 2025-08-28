from lida import Manager, llm, TextGenerator, TextGenerationConfig
from llmx import TextGenerationResponse, Message
from llmx.utils import cache_request, num_tokens_from_messages
from typing import Union, List, Dict, Any,Callable
import os
from dataclasses import asdict
from lib.llm_client import llm_factory
from llama_index.core.chat_engine import SimpleChatEngine
from llama_index.core.llms import LLM,ChatMessage
from llama_index.core.chat_engine.types import AgentChatResponse

def get_default_llm(**generate_kwargs):
    return llm_factory(
            provider=os.environ.get("LLM_PROVIDER", "openai"),
            model=os.environ.get("LLM_MODEL", "gpt-4o-mini"),
            api_key=os.environ["LLM_API_KEY"],
            api_base=os.environ.get("LLM_BASE_URL"),
            **{"temperature":0,**generate_kwargs}
        )

class LLamaIndexTextGenerator(TextGenerator):
    def __init__(
        self,
        get_llm: Callable=get_default_llm,
        provider: str = "openai",
    ):
        super().__init__(provider=provider)
        self._get_llm = get_llm
        self._llm=get_llm()
        # self._chat_engine = SimpleChatEngine.from_defaults(llm=self._llm)
        self.model_max_token = (
            self._llm.max_tokens if getattr(self._llm, "max_tokens",None) else 4096
        )

    @classmethod
    def from_defaults(
        cls,
        # api_key: str = os.environ.get("OPENAI_API_KEY", None),
        provider: str = "openai",
        # api_base: str = None,
        # model: str = None,
        get_llm:Callable=get_default_llm,
        **kwargs,
    ):
        return cls(
            get_llm=get_llm,
            provider=provider,
        )

    def generate(
        self,
        messages: Union[List[dict], str],
        config: TextGenerationConfig = TextGenerationConfig(),
        **kwargs,
    ) -> TextGenerationResponse:
        use_cache = config.use_cache
        # model = config.model or self.model_name
        model="default"
        prompt_tokens = self.count_tokens(messages)
        max_tokens = max(self.model_max_token - prompt_tokens - 10, 200)
        generate_kwargs={
            "temperature": config.temperature,
            "max_tokens": max_tokens,
            "top_p": config.top_p,
            "frequency_penalty": config.frequency_penalty,
            "presence_penalty": config.presence_penalty,
            "n": config.n,
        }
        oai_config = {
            "model": model,
            "temperature": config.temperature,
            "max_tokens": max_tokens,
            "top_p": config.top_p,
            "frequency_penalty": config.frequency_penalty,
            "presence_penalty": config.presence_penalty,
            "n": config.n,
            "messages": messages,
        }

        self.model_name = model
        cache_key_params = (oai_config) | {"messages": messages}
        if use_cache:
            response = cache_request(cache=self.cache, params=cache_key_params)
            if response:
                return TextGenerationResponse(**response)
        if isinstance(messages,str):
            cur_msg=messages
            chat_history=[]
        else:
            cur_msg=messages[-1]['content']
            chat_history=messages[:-1]
        print(chat_history)
        oai_response: AgentChatResponse = SimpleChatEngine.from_defaults(llm=self._get_llm(
            **generate_kwargs
        )).chat(cur_msg,chat_history=[ChatMessage.model_validate(ch) for ch in chat_history])

        response = TextGenerationResponse(
            text=[Message(role="system", content=oai_response.response)],
            logprobs=[],
            config=oai_config,
            usage=dict(),
        )
        # if use_cache:
        cache_request(
            cache=self.cache, params=cache_key_params, values=asdict(response)
        )
        return response

    def count_tokens(self, text) -> int:
        if hasattr(self._llm, "_tokenizer"):
            try:
                return len(self._llm._tokenizer.encode(text))
            except Exception as e:
                pass
        return num_tokens_from_messages(text)




from lida.datamodel import ChartExecutorResponse
import pandas as pd

def visualize_from_pd(data: pd.DataFrame):
    lida = Manager(text_gen=LLamaIndexTextGenerator())
    summary = lida.summarize(data)
    goals = lida.goals(summary)
    charts: List[ChartExecutorResponse] = [
        item for g in goals for item in lida.visualize(summary=summary, goal=g)
    ]
    return charts


def visualize_from_dict(data: Dict[str, Any]):
    return visualize_from_pd(pd.DataFrame(data))


def show_base64_image(b64_string: str, title: str = "Image Viewer"):
    """
    Display a base64-encoded image using matplotlib.

    Args:
        b64_string (str): Base64-encoded image string (can include or exclude 'data:image/...;base64,' prefix)
        title (str): Title of the matplotlib window
    """
    import base64
    import io
    import matplotlib.pyplot as plt
    from PIL import Image

    # Strip data URI prefix if present
    if "," in b64_string:
        b64_string = b64_string.split(",")[1]

    # Decode and open image
    image_data = base64.b64decode(b64_string)
    image = Image.open(io.BytesIO(image_data))

    # Display using matplotlib
    plt.imshow(image)
    plt.axis("off")
    plt.title(title)
    plt.show()


if __name__ == "__main__":
    import pandas as pd

    data = {
        "id": [1, 2, 3, 4, 5],
        "name": [
            "Alice Smith",
            "Bob Johnson",
            "Charlie Lee",
            "Diana Adams",
            "Evan Wright",
        ],
        "email": [
            "alice.smith@example.com",
            "bob.johnson@example.com",
            "charlie.lee@example.com",
            "diana.adams@example.com",
            "evan.wright@example.com",
        ],
        "age": [28, 34, 25, 42, 30],
        "signup_date": [
            "2024-01-10",
            "2024-02-15",
            "2024-03-20",
            "2024-04-05",
            "2024-05-01",
        ],
    }

    df = pd.DataFrame(data)
    df=pd.read_csv("/home/rejk/Documents/carvoicechat_delayed/src/data/lynkco_suzuki.csv")
    successfuls = [item for item in visualize_from_pd(df) if item.status]
    for i, item in enumerate(successfuls):
        show_base64_image(item.raster, f"Image {i}")
