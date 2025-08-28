import os
import requests
DEFAULT_PARSE_IMAGE_SYSTEM_PROMT = """You are an AI assistant that processes images. Your task is to transcribe the content from the image into markdown format.

1. Do not use any '#' for a), b), c),... etc or 1), 2), 3),...etc
2. If you encounter a equation, notice the following rules:
    - The equation can be on multiple lines, detect all the lines of the equation.
        - Convert the method in the image into a single latex block with all expressions inside a pair of dollar signs ($$). Try to get both legs before and after the equal sign(=) (i.e. $$ \text{Gross bonus amount} = \text{Bonus} \times \left(100 - \frac{\text{Date of absent in a year}}{22 \times 12}\right) $$)
3. Only respond with the markdown content, without any additional explanation or description.
4. Don't annotate ```markdown  in the response
"""
DEFAULT_IMAGE_TO_MARKDOWN_PROMPT = (
    "Transcribe the content from this image into markdown format"
)
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")


def image_to_markdown(
    base64_img: str,
    system_prompt: str = DEFAULT_PARSE_IMAGE_SYSTEM_PROMT,
    image_to_markdown_prompt: str = DEFAULT_IMAGE_TO_MARKDOWN_PROMPT,
    api_key: str = OPENAI_API_KEY,
    max_tokens: int = 4096
) -> str:
    headers = {"Content-Type": "application/json",
               "Authorization": f"Bearer {api_key}"}

    payload = {
        "model": "gpt-4o-mini",
        "messages": [
            {
                "role": "system",
                "content": [
                    {"type": "text", "text": system_prompt},
                ],
            },
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": image_to_markdown_prompt},
                    {
                        "type": "image_url",
                        "image_url": {"url": f"data:image/jpeg;base64,{base64_img}"},
                    },
                ],
            },
        ],
        "max_tokens": max_tokens,
    }
    response = requests.post(
        "https://api.openai.com/v1/chat/completions", headers=headers, json=payload
    )
    print(response.json())
    response_content = response.json()["choices"][0]["message"]["content"]
    return response_content
