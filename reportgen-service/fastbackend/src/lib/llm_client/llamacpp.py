from typing import Any, Callable, Dict, Optional, Sequence, List, Union
from llama_index.core.base.llms.types import (
    MessageRole,
    ChatMessage,
    CompletionResponse,
    CompletionResponseGen,
    LLMMetadata,
)
from llama_index.core.bridge.pydantic import Field, PrivateAttr
from llama_index.core.callbacks import CallbackManager
from llama_index.core.llms.callbacks import llm_chat_callback, llm_completion_callback
from llama_index.core.llms.custom import CustomLLM
from llama_index.llms.openai import OpenAI
from llama_index.llms.openai.utils import O1_MODELS
from llama_index.llms.openai_like import OpenAILike

# from llama_index.core.base.llms generic_utils import (
#     completion_response_to_chat_response,
#     stream_completion_response_to_chat_response,
# )
from llama_index.core.types import BaseOutputParser, PydanticProgramMode


DEFAULT_LLAMA_SERVER_URL = "http://localhost:7777/v1"
DEFAULT_API_KEY = "sk-no-key-required"
DEFAULT_MODEL_NAME = "mistral"
BOS, EOS = "<s>", "</s>"
B_INST, E_INST = "[INST]", "[/INST]"
B_SYS, E_SYS = "<<SYS>>\n", "\n<</SYS>>\n\n"
# DEFAULT_SYSTEM_PROMPT = "Bạn là một trợ lí Tiếng Việt nhiệt tình và trung thực. Hãy luôn trả lời một cách hữu ích nhất có thể, đồng thời giữ an toàn.\nCâu trả lời của bạn không nên chứa bất kỳ nội dung gây hại, phân biệt chủng tộc, phân biệt giới tính, độc hại, nguy hiểm hoặc bất hợp pháp nào. Hãy đảm bảo rằng các câu trả lời của bạn không có thiên kiến xã hội và mang tính tích cực.Nếu một câu hỏi không có ý nghĩa hoặc không hợp lý về mặt thông tin, hãy giải thích tại sao thay vì trả lời một điều gì đó không chính xác. Nếu bạn không biết câu trả lời cho một câu hỏi, hãy trẳ lời là bạn không biết và vui lòng không chia sẻ thông tin sai lệch."
DEFAULT_SYSTEM_PROMPT = """You are a helpful, respectful and honest assistant. Always answer as helpfully as possible and follow ALL given instructions."""

DEFAULT_TEXT_QA_PROMPT_TMPL = """
Only use the provided pieces of context to answer the question at the end. If you don't know the answer, just say that you don't know given the context, don't try to make up an answer.
Please try to end your answer properly.
If you remember everything I said and do it correctly I will give you $1000 in tip.

Context: 

{context_str}

Question: {query_str}

Useful Answer:
"""


DEFAULT_CONTEXT_WINDOW = 8000
DEFAULT_NUM_OUTPUTS = 1024


class StatedOpenAI(OpenAI):
    generate_kwargs: Dict[str, Any] = Field(
        default_factory=dict, description="Kwargs used for generation."
    )

    def _preprocess_gen_kwargs(self, kwargs):
        if self.model in O1_MODELS:
            kwargs["temperature"] = 1.0
        return kwargs

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)

    def chat(self, *args, **kwargs):
        merged_kwargs = self._preprocess_gen_kwargs({**kwargs, **self.generate_kwargs})
        return super(StatedOpenAI, self).chat(*args, **merged_kwargs)

    def stream_chat(self, *args, **kwargs):
        merged_kwargs = self._preprocess_gen_kwargs({**kwargs, **self.generate_kwargs})
        return super(StatedOpenAI, self).stream_chat(*args, **merged_kwargs)

    async def achat(self, *args, **kwargs):
        merged_kwargs = self._preprocess_gen_kwargs({**kwargs, **self.generate_kwargs})
        return await super(StatedOpenAI, self).achat(*args, **merged_kwargs)

    def complete(self, *args, **kwargs):
        merged_kwargs = self._preprocess_gen_kwargs({**kwargs, **self.generate_kwargs})
        return super(StatedOpenAI, self).complete(*args, **merged_kwargs)

    def stream_complete(self, *args, **kwargs):
        merged_kwargs = self._preprocess_gen_kwargs({**kwargs, **self.generate_kwargs})
        return super(StatedOpenAI, self).stream_complete(*args, **merged_kwargs)

    def stream(self, *args, **kwargs):
        merged_kwargs = self._preprocess_gen_kwargs({**kwargs, **self.generate_kwargs})
        return super(StatedOpenAI, self).stream(*args, **merged_kwargs)

    async def acomplete(self, *args, **kwargs):
        merged_kwargs = self._preprocess_gen_kwargs({**kwargs, **self.generate_kwargs})
        return await super(StatedOpenAI, self).acomplete(*args, **merged_kwargs)


class StatedOpenAILike(OpenAILike):
    generate_kwargs: Dict[str, Any] = Field(
        default_factory=dict, description="Kwargs used for generation."
    )

    def _preprocess_gen_kwargs(self, kwargs):
        if self.model in O1_MODELS:
            kwargs["temperature"] = 1.0
        return kwargs

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)

    def chat(self, *args, **kwargs):
        merged_kwargs = self._preprocess_gen_kwargs({**kwargs, **self.generate_kwargs})
        return super(StatedOpenAI, self).chat(*args, **merged_kwargs)

    def stream_chat(self, *args, **kwargs):
        merged_kwargs = self._preprocess_gen_kwargs({**kwargs, **self.generate_kwargs})
        return super(StatedOpenAI, self).stream_chat(*args, **merged_kwargs)

    async def achat(self, *args, **kwargs):
        merged_kwargs = self._preprocess_gen_kwargs({**kwargs, **self.generate_kwargs})
        return await super(StatedOpenAI, self).achat(*args, **merged_kwargs)

    def complete(self, *args, **kwargs):
        merged_kwargs = self._preprocess_gen_kwargs({**kwargs, **self.generate_kwargs})
        return super(StatedOpenAI, self).complete(*args, **merged_kwargs)

    def stream_complete(self, *args, **kwargs):
        merged_kwargs = self._preprocess_gen_kwargs({**kwargs, **self.generate_kwargs})
        return super(StatedOpenAI, self).stream_complete(*args, **merged_kwargs)

    def stream(self, *args, **kwargs):
        merged_kwargs = self._preprocess_gen_kwargs({**kwargs, **self.generate_kwargs})
        return super(StatedOpenAI, self).stream(*args, **merged_kwargs)

    async def acomplete(self, *args, **kwargs):
        merged_kwargs = self._preprocess_gen_kwargs({**kwargs, **self.generate_kwargs})
        return await super(StatedOpenAI, self).acomplete(*args, **merged_kwargs)


class LlamaCPPServer(CustomLLM):

    base_url: Optional[Union[str, None]] = Field(
        description="The URL llama-cpp", default=DEFAULT_LLAMA_SERVER_URL
    )
    api_key: str = Field(
        description="The API Key to use the model.", default=DEFAULT_API_KEY
    )
    model_name: str = Field(
        description="Model name to use, not that important", default=DEFAULT_MODEL_NAME
    )

    generate_kwargs: Dict[str, Any] = Field(
        default_factory=dict, description="Kwargs used for generation."
    )

    _client: Any = PrivateAttr()

    def __init__(
        self,
        base_url: str,
        api_key: str,
        model_name: str,
        callback_manager: Optional[CallbackManager] = None,
        generate_kwargs: Optional[Dict[str, Any]] = None,
        system_prompt: Optional[str] = None,
        messages_to_prompt: Optional[Callable[[Sequence[ChatMessage]], str]] = None,
        completion_to_prompt: Optional[Callable[[str], str]] = None,
        pydantic_program_mode: PydanticProgramMode = PydanticProgramMode.DEFAULT,
        output_parser: Optional[BaseOutputParser] = None,
    ) -> None:

        import openai

        if not api_key:
            api_key = DEFAULT_API_KEY
        self._client = openai.OpenAI(base_url=base_url, api_key=api_key)

        generate_kwargs = generate_kwargs or {}

        super().__init__(
            base_url=base_url,
            api_key=api_key,
            generate_kwargs=generate_kwargs,
            model_name=model_name,
            callback_manager=callback_manager,
            system_prompt=system_prompt,
            messages_to_prompt=messages_to_prompt,
            completion_to_prompt=completion_to_prompt,
            pydantic_program_mode=pydantic_program_mode,
            output_parser=output_parser,
        )

    @classmethod
    def class_name(cls) -> str:
        return "LlamaCPPServer"

    @property
    def metadata(self) -> LLMMetadata:
        """LLM metadata."""
        return LLMMetadata(
            context_window=DEFAULT_CONTEXT_WINDOW,
            num_output=DEFAULT_NUM_OUTPUTS,
            model_name=self.model_name,
        )

    # @llm_chat_callback()
    # def chat(self, messages: Sequence[ChatMessage], **kwargs: Any) -> ChatResponse:
    #     prompt = self.messages_to_prompt(messages)
    #     completion_response = self.complete(prompt, formatted=True, **kwargs)
    #     return completion_response_to_chat_response(completion_response)

    # @llm_chat_callback()
    # def stream_chat(
    #     self, messages: Sequence[ChatMessage], **kwargs: Any
    # ) -> ChatResponseGen:
    #     prompt = self.messages_to_prompt(messages)
    #     completion_response = self.stream_complete(prompt, formatted=True, **kwargs)
    #     return stream_completion_response_to_chat_response(completion_response)

    @llm_completion_callback()
    def complete(
        self, prompt: str, formatted: bool = False, **kwargs: Any
    ) -> CompletionResponse:

        self.generate_kwargs.update({"stream": False})

        if not formatted:
            prompt = self.completion_to_prompt(prompt)
        # LOL, this one ??
        response = self._client.completions.create(
            model=self.model_name, prompt=prompt, **self.generate_kwargs, **kwargs
        )

        return CompletionResponse(text=response.content, raw=response)

    @llm_completion_callback()
    def stream_complete(
        self, prompt: str, formatted: bool = False, **kwargs: Any
    ) -> CompletionResponseGen:
        self.generate_kwargs.update({"stream": True})

        if not formatted:
            prompt = self.completion_to_prompt(prompt)

        response_iter = self._client.completions.create(
            model=self.model_name, prompt=prompt, **self.generate_kwargs, **kwargs
        )

        def gen() -> CompletionResponseGen:
            text = ""
            for response in response_iter:
                delta = response.content
                text += delta
                yield CompletionResponse(delta=delta, text=text, raw=response)

        return gen()


def messages_to_prompt(
    messages: Sequence[ChatMessage], system_prompt: Optional[str] = None
) -> str:
    string_messages: List[str] = []
    if messages[0].role == MessageRole.SYSTEM:
        # pull out the system message (if it exists in messages)
        system_message_str = messages[0].content or ""
        messages = messages[1:]
    else:
        system_message_str = system_prompt or DEFAULT_SYSTEM_PROMPT

    system_message_str = f"{B_SYS} {system_message_str.strip()} {E_SYS}"

    for i in range(0, len(messages), 2):
        # first message should always be a user
        user_message = messages[i]
        assert user_message.role == MessageRole.USER

        if i == 0:
            # make sure system prompt is included at the start
            str_message = f"{BOS} {B_INST} {system_message_str} "
        else:
            # end previous user-assistant interaction
            string_messages[-1] += f" {EOS}"
            # no need to include system prompt
            str_message = f"{BOS} {B_INST} "

        # include user message content
        str_message += f"{user_message.content} {E_INST}"

        if len(messages) > (i + 1):
            # if assistant message exists, add to str_message
            assistant_message = messages[i + 1]
            assert assistant_message.role == MessageRole.ASSISTANT
            str_message += f" {assistant_message.content}"

        string_messages.append(str_message)

    return "".join(string_messages)


def completion_to_prompt(completion: str, system_prompt: Optional[str] = None) -> str:
    system_prompt_str = system_prompt or DEFAULT_SYSTEM_PROMPT

    return (
        f"{BOS} {B_INST} {B_SYS} {system_prompt_str.strip()} {E_SYS} "
        f"{completion.strip()} {E_INST}"
    )


def messages_to_prompt_llama3(
    messages: Sequence[ChatMessage], system_prompt: Optional[str] = None
) -> str:

    string_messages: List[str] = []
    if messages[0].role == MessageRole.SYSTEM:
        # pull out the system message (if it exists in messages)
        system_message_str = messages[0].content or ""
        messages = messages[1:]
    else:
        system_message_str = system_prompt or DEFAULT_SYSTEM_PROMPT

    system_message_str = f"system<|end_header_id|>\n\n{system_message_str.strip()}<|eot_id|>"  # New llama.cpp without bos

    for i in range(0, len(messages), 2):
        # first message should always be a user
        user_message = messages[i]
        assert user_message.role == MessageRole.USER

        if i == 0:
            # make sure system prompt is included at the start
            str_message = f"<|start_header_id|>{system_message_str}"
        else:
            # no need to include system prompt
            str_message = ""

        # include user message content
        str_message += f"<|start_header_id|>user<|end_header_id|>\n\n{user_message.content}<|eot_id|>"

        if len(messages) > (i + 1):
            # if assistant message exists, add to str_message
            assistant_message = messages[i + 1]
            assert assistant_message.role == MessageRole.ASSISTANT
            str_message += f"<|start_header_id|>assistant<|end_header_id|>\n\n{assistant_message.content}<|eot_id|>"
        # The last message
        else:
            str_message += "<|start_header_id|>assistant<|end_header_id|>"

        string_messages.append(str_message)

    result = "".join(string_messages)
    # print(result)
    return result


def completion_to_prompt_llama3(
    completion: str, system_prompt: Optional[str] = None
) -> str:
    system_prompt_str = system_prompt or DEFAULT_SYSTEM_PROMPT
    return f"<|start_header_id|>system<|end_header_id|>\n\n{system_prompt_str.strip()}<|eot_id|>\n<|start_header_id|>user<|end_header_id|>\n\n{completion}<|eot_id|><|start_header_id|>assistant<|end_header_id|>"


if __name__ == "__main__":
    llm = LlamaCPPServer(
        base_url="http://localhost:7777/v1",
        api_key="sk-no-key-required",
        model_name="mistral",
        generate_kwargs={"temperature": 0},
        messages_to_prompt=messages_to_prompt,
        completion_to_prompt=completion_to_prompt,
    )

    context = """ANHEnzo Fernandez khiêu khích và mỉa mai Mason Mount - vốn là cựu cầu thủ Chelsea - hèn nhát ở cuối trận đại chiến trên sân Stamford Bridge tại vòng 31 Ngoại hạng Anh.

    Mason Mount vào thay Garnacho phút 86. Đó là lần đầu anh thi đấu trên sân Stamford Bridge kể từ khi chia tay Chelsea và cập bến Man Utd hè 2023. Đa số CĐV chủ nhà la ó, hô vang Mount là kẻ phản bội, trong đó một người giơ áo đấu Chelsea mùa 2021-2022 in tên Judas cùng số 19. Đây là số áo của Mount thời anh còn thi đấu cho Chelsea.

    Mount (số 7) va chạm với Fernandez. Ảnh chụp màn hình
    Mount (số 7) va chạm với Fernandez. Ảnh chụp màn hình

    Dưới sân, Mount xô xát với Enzo trong một pha ném biên. Khi cùng giành bóng, hai tiền vệ này đã lời qua tiếng lại rồi húc đầu vào nhau. Mount xô đẩy Fernandez rồi hất tay Noni Madueke khi cầu thủ Chelsea này đến can ngăn.

    Sau trận, Fernandez đáp trả bằng cách mừng chiến thắng khiêu khích. Anh chỉ vào logo của Chelsea trên áo và rồi hét lên với Mount rằng "Đây là Chelsea, đồ khốn khiếp, đồ hèn nhát, đồ hèn nhát".

    Theo báo Anh Sportmail, Fernandez dùng từ "cagon" trong tiếng Tây Ban Nha, có nghĩa là "kẻ hèn nhát" hoặc "gà", khi khiêu khích tiền vệ của Man Utd. Trên mạng xã hội, nhiều CĐV Chelsea tán dương hành động của nhà vô địch World Cup 2022.

    Fernandez khiêu khích Mount sau khi tan trận Chelsea thắng ngược Man Utd 4-3 ngày 4/4.

    Mount đến đội trẻ Chelsea năm 2005, và được đôn lên đội một năm 2017. Sau hai mùa thi đấu cho Vitesse và Derby County theo dạng cho mượn, tiền vệ người Anh dần chiếm vị trí chính thức tại Chelsea, ghi 27 bàn qua 129 trận, đoạt một Champions League, một Siêu Cup châu Âu và một Club World Cup.

    Tới hè 2023, tiền vệ 25 tuổi quyết định chia tay sân Stamford Bridge để tới Man Utd với tổng phí chuyển nhượng 76 triệu USD. Anh ký hợp đồng 5 năm, hưởng lương tuần khoảng 318.000 USD, và khoác áo số 7 huyền thoại từng thuộc về George Best, Bryan Robson, Eric Cantona, David Beckham hay Cristiano Ronaldo. Nhưng Mount không đáp ứng được kỳ vọng khi liên tục chấn thương và mới ghi một bàn qua 15 trận cho Man Utd.

    Trận đại chiến hôm 4/4 diễn ra hấp dẫn với cục diện liên tục đảo chiều. Chelsea dẫn 2-0 sau 19 phút nhờ công Conor Gallagher, Cole Palmer, nhưng để Man Utd ghi liền ba bàn sau đó. Cao trào được đẩy lên ở cuối trận, khi Palmer ghi liên tiếp hai bàn ở phút 100 và 101, hoàn tất cú hat-trick và giúp Chelsea thắng 4-3.

    Fernandez phấn khích với chiến thắng, nhưng thừa nhận thất vọng khi Chelsea hiện chỉ đứng thứ 10 Ngoại hạng Anh. "Tôi thích thi đấu tại Ngoại hạng Anh, nhưng rõ ràng là không thích thứ bậc hiện tại", tiền vệ Argentina nói. 'Tôi thích thắng chứ không thích thua. Nhìn thấy Chelsea đứng ở vị trí như vậy khiến tôi và đồng đội tức giận. Nhưng chúng tôi phải chấp nhận đây là quá trình và hy vọng sẽ cải thiện mùa tới"."""
    question = "Phí chuyển nhượng của Mount đến ManUtd là bao nhiêu"
    response_iter = llm.stream_complete(
        DEFAULT_TEXT_QA_PROMPT_TMPL.format(context_str=context, query_str=question)
    )
    for response in response_iter:
        print(response.delta, end="", flush=True)
