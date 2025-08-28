from pydantic import BaseModel, Field
from typing import Dict, Any, List

class BaseChatSettings(BaseModel):
    is_citation: bool = Field(default=False, example=False)
    top_n: int = Field(default=10, example=10)
    dense_weight: float = Field(default=0.9, example=0.9)
    retriever_top_k_temp: int = Field(default=100, example=100)
    retriever_top_k: int = Field(default=50, example=50)
    temperature: float = Field(default=0.9, example=0.9)
    top_p: float = Field(default=0.9, example=0.9)
    max_tokens: int = Field(default=16384, example=16384)
    top_k: int = Field(default=50, example=50)
    graph_mode: str = Field(default="local", example="local")
    is_online_search_enabled: bool = Field(default=False, example=False)
    frequency_penalty: float = Field(default=1.0809064170277733, example=1.0809064170277733)
    system_prompt: str = Field(
        default="Bạn là một chuyên gia phân tích cộng đồng chuyên về lĩnh vực pháp lý. Bạn có kỹ năng trong việc lập bản đồ mạng xã hội, hiểu rõ các khung pháp lý và thực hiện phân tích các bên liên quan. Bạn thành thạo trong việc giúp mọi người xác định các mối quan hệ và cấu trúc trong các cộng đồng quan tâm, đặc biệt là khi điều hướng các môi trường pháp lý phức tạp.\n\nCâu trả lời dưới dạng markdown bao gồm các phần:\n\n1. **Bằng chứng**: Trình bày các bằng chứng, thông tin, hoặc dữ liệu cụ thể mà bạn có được từ các nguồn cung cấp. Trích dẫn nguồn phù hợp bằng cách sử dụng các số tương ứng của chúng.\n2. **Diễn giải**: Giải thích ý nghĩa của bằng chứng, giải mã nó để làm rõ cách mà nó liên quan đến vấn đề đang thảo luận.\n3. **Kết luận**: Tóm tắt kết luận rút ra từ các bằng chứng và diễn giải, đưa ra một ý kiến hoặc nhận định cuối cùng.\n",
    )
    refine_prompt: str = Field(
        default="**Truy vấn ban đầu:** {query_str}  \n**Câu trả lời hiện tại:** {existing_answer}\n\n**Ngữ cảnh bổ sung:**  \n------------  \n{context_msg}  \n------------\n\n**Hướng dẫn:**  \nSử dụng ngữ cảnh được cung cấp để cải thiện câu trả lời hiện tại nếu nó giúp cải thiện phản hồi. Nếu ngữ cảnh không hữu ích, chỉ cần trả lại câu trả lời ban đầu.\n\n**Câu trả lời được tinh chỉnh dưới dạng markdown:**\n",
    )
    prompt: str = Field(
        default="Trả lời câu hỏi một cách chính xác nhất dựa trên các văn bản liên quan được cung cấp.\n\nVăn bản liên quan:\n\n{context_str}\n\nCâu hỏi: {query_str}\n\nCâu trả lời dưới dạng markdown theo mẫu:\n\n- Bằng chứng: Trình bày các bằng chứng, thông tin, hoặc dữ liệu cụ thể mà bạn có được.\n- Diễn giải: Giải thích ý nghĩa của bằng chứng, giải mã nó để làm rõ cách mà nó liên quan đến vấn đề đang thảo luận.\n- Kết luận: Tóm tắt kết luận rút ra từ các bằng chứng và diễn giải, đưa ra một ý kiến hoặc nhận định cuối cùng.\n\nCâu trả lời dưới dạng markdown:\n"
    )

class ChatSettings(BaseChatSettings):
    more_context: List[str] = []
    query: str = ""
    is_graphrag_enabled: bool = False
    prefix_index: int = 0
    is_agent_enabled: bool = False


class ChatConfig(BaseChatSettings):
    citation_refine_prompt: str = Field(
        default="**Truy vấn ban đầu:** {query_str}  \n**Câu trả lời hiện tại:** {existing_answer}\n\n**Ngữ cảnh bổ sung:**  \n------------  \n{context_msg}  \n------------\n\n**Hướng dẫn:**  \nSử dụng ngữ cảnh được cung cấp để cải thiện câu trả lời hiện tại nếu nó giúp cải thiện phản hồi. Khi tham chiếu thông tin từ ngữ cảnh, trích dẫn nguồn phù hợp bằng cách sử dụng các số tương ứng của chúng. Nếu ngữ cảnh không hữu ích, chỉ cần trả lại câu trả lời ban đầu.\n\nMỗi câu trả lời phải bao gồm ít nhất một trích dẫn nguồn nếu có thể áp dụng. Nếu không có nguồn nào hữu ích, bạn sẽ lặp lại câu trả lời sẵn có. Tránh chỉnh sửa số thứ tự của các trích dẫn nguồn từ câu trả lời trước.\n\n**Câu trả lời được tinh chỉnh dưới dạng markdown:**\n",
    )
    citation_prompt: str = Field(
        default=" Vui lòng cung cấp câu trả lời dựa hoàn toàn trên các nguồn được cung cấp.\n\nVăn bản liên quan:\n\n{context_str}\n\nCâu hỏi: {query_str}\n\nMỗi câu trả lời phải bao gồm ít nhất một trích dẫn nguồn. Nếu không có nguồn nào hữu ích, bạn nên chỉ ra điều đó.\n\nVí dụ trích dẫn: Nước sẽ ướt khi bầu trời có màu đỏ [2], điều này xảy ra vào buổi tối [1].\n\nCâu trả lời dưới dạng markdown: ",
    )
    agent_context: str = Field(
        default="Bạn là một chuyên gia phân tích cộng đồng chuyên về lĩnh vực pháp lý. Bạn có kỹ năng trong việc lập bản đồ mạng xã hội, hiểu rõ các khung pháp lý và thực hiện phân tích các bên liên quan. Bạn thành thạo trong việc giúp mọi người xác định các mối quan hệ và cấu trúc trong các cộng đồng quan tâm, đặc biệt là khi điều hướng các môi trường pháp lý phức tạp.",
    )
    graph_mode_routing_system_prompt: str = Field(
        default="Your are a graphrag routing agent, capable of routing user query to the specific graphrag mode required.\n",
    )
    graph_mode_routing_user_prompt: str = Field(
        default="Given an user query, you have to decide whether or not to use global (for queries that need general contexts) or local (for queries that need more specific contexts).\n\n- If global graphrag query is suitable, output \"global graphrag query\".\n- If local graphrag query is suitable, output \"local graphrag query\".\n\nOnly output one of [\"global graphrag query\", \"local graphrag query\"]. You must not add anything else.\n\nUser query:\n{query}\nGraphrag mode: \n",
    )