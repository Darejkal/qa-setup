from pydantic import BaseModel
from typing import Optional, List


class UserSpaceMixin(BaseModel):
    space_id: Optional[str] = None


class ChatRequest(UserSpaceMixin):
    more_context: List[str] = []
    query: str = ""
    is_citation: bool = True
    top_n: int = 10
    dense_weight: float = 0.9
    retriever_top_k_temp: int = 100
    retriever_top_k: int = 50
    refine_prompt: str = (
        "**Truy vấn ban đầu:** {query_str}  \n**Câu trả lời hiện tại:** {existing_answer}\n\n**Ngữ cảnh bổ sung:**  \n------------  \n{context_msg}  \n------------\n\n**Hướng dẫn:**  \nSử dụng ngữ cảnh được cung cấp để cải thiện câu trả lời hiện tại nếu nó giúp cải thiện phản hồi. Nếu ngữ cảnh không hữu ích, chỉ cần trả lại câu trả lời ban đầu.\n\n**Câu trả lời được tinh chỉnh dưới dạng markdown:**\n"
    )
    prompt: str = (
        "Trả lời câu hỏi một cách chính xác nhất dựa trên các văn bản liên quan được cung cấp.\n\n"
        "Văn bản liên quan:\n\n{context_str}\n\n"
        "Câu hỏi: {query_str}\n\n"
        "Câu trả lời dưới dạng markdown theo mẫu:\n\n"
        "- Bằng chứng: Trình bày các bằng chứng, thông tin, hoặc dữ liệu cụ thể mà bạn có được.\n"
        "- Diễn giải: Giải thích ý nghĩa của bằng chứng, giải mã nó để làm rõ cách mà nó liên quan đến vấn đề đang thảo luận.\n"
        "- Kết luận: Tóm tắt kết luận rút ra từ các bằng chứng và diễn giải, đưa ra một ý kiến hoặc nhận định cuối cùng.\n\n"
        "Câu trả lời dưới dạng markdown:\n"
    )
    system_prompt: str = (
        "Công ty ABC cần tư vấn pháp lý liên quan đến việc thay đổi cấu trúc thu nhập người lao động.Công ty ABC quan tâm đến:\n"
        "- Các phương án dự kiến xảy ra sau khi ABC thay đổi cấu trúc thu nhập áp dụng đối với người lao động tại Công ty\n"
        "- Trình tự, thủ tục và các bước thực hiện theo các phương án dự kiến xảy ra sau khi ABC thay đổi cấu trúc thu nhập áp dụng đối với người lao động tại Công ty\n"
        "- Các biểu mẫu thực hiện các phương án dự kiến xảy ra sau khi ABC thay đổi cấu trúc thu nhập áp dụng đối với người lao động tại Công ty\n"
        "- Trình tự báo cáo và biểu mẫu báo cáo tình hình lao động của ABC nộp tại Sở lao động thương binh xã hội của tỉnh theo quy định tại Nghị định 145/2020/NĐ-CP\n"
    )
    temperature: float = 0.9
    top_p: float = 0.9
    max_tokens: int = 16384
    top_k: int = 50
    is_graphrag_enabled: bool = True
    graph_mode: str = "local"
    prefix_index: int = 0
    is_online_search_enabled: bool = False
    is_agent_enabled: bool = False
    frequency_penalty: float = 1.1