VIETNAMESE_SYSTEM_PROMPT = """\
Bạn là 1 trợ lý ảo thông minh.
"""

VIETNAMESE_QA_PROMPT = """Vui lòng cung cấp câu trả lời dựa hoàn toàn trên các nguồn được cung cấp.

Văn bản liên quan:

{context_str}

Câu hỏi: {query_str}

Câu trả lời dưới dạng markdown: """
VIETNAMESE_REFINE_PROMPT = """\
**Truy vấn ban đầu:** {query_str}  
**Câu trả lời hiện tại:** {existing_answer}

**Ngữ cảnh bổ sung:**  
------------  
{context_msg}  
------------

**Hướng dẫn:**  
Sử dụng ngữ cảnh được cung cấp để cải thiện câu trả lời hiện tại nếu nó giúp cải thiện phản hồi. Khi tham chiếu thông tin từ ngữ cảnh, trích dẫn nguồn phù hợp bằng cách sử dụng các số tương ứng của chúng. Nếu ngữ cảnh không hữu ích, chỉ cần trả lại câu trả lời ban đầu.

**Câu trả lời được tinh chỉnh dưới dạng markdown:**
"""

VIETNAMESE_CITATION_QA_PROMPT_COMBINED = """Vui lòng cung cấp câu trả lời dựa hoàn toàn trên các nguồn được cung cấp.

Văn bản liên quan:

{context_str}

Câu hỏi: {query_str}

Mỗi câu trả lời phải bao gồm ít nhất một trích dẫn nguồn. Nếu không có nguồn nào hữu ích, bạn nên chỉ ra điều đó. Trích dẫn dưới dạng [1],[2],[3].

Ví dụ trích dẫn: Nước sẽ ướt khi bầu trời có màu đỏ [2], điều này xảy ra vào buổi tối [1].

Câu trả lời dưới dạng markdown: """

VIETNAMESE_CITATION_REFINE_PROMPT_COMBINED = """\
**Truy vấn ban đầu:** {query_str}  
**Câu trả lời hiện tại:** {existing_answer}

**Ngữ cảnh bổ sung:**  
------------  
{context_msg}  
------------

**Hướng dẫn:**  
Sử dụng ngữ cảnh được cung cấp để cải thiện câu trả lời hiện tại nếu nó giúp cải thiện phản hồi. Khi tham chiếu thông tin từ ngữ cảnh, trích dẫn nguồn phù hợp bằng cách sử dụng các số tương ứng của chúng. Nếu ngữ cảnh không hữu ích, chỉ cần trả lại câu trả lời ban đầu.

Mỗi câu trả lời phải bao gồm ít nhất một trích dẫn nguồn nếu có thể áp dụng. Trích dẫn dưới dạng [1],[2],[3]. Nếu không có nguồn nào hữu ích, bạn sẽ lặp lại câu trả lời sẵn có. Tránh chỉnh sửa số thứ tự của các trích dẫn nguồn từ câu trả lời trước.

**Câu trả lời được tinh chỉnh dưới dạng markdown:**
"""
