from .handler import *
for item in retrieve_chunk(space_id="KB_31",
    query="""
    Tổng số KHDN có ít nhất 1 xe đang hoạt động, ngày dùng app cuối cùng trước 1/10/2024
    """.strip()                     
):
    print(item.get_text()+"\n"+item.metadata.get("code",""))
    print()