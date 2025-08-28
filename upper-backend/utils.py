import re
from pylatexenc.latex2text import LatexNodes2Text

def convert_latex_in_markdown(markdown_str):
    # Function to convert LaTeX to plain text
    def latex_to_text(latex_str):
        return LatexNodes2Text().latex_to_text(latex_str)
    
    # Split the markdown text into lines
    lines = markdown_str.split('\n')
    converted_lines = []
    inside_latex_block = False
    latex_block = []

    for line in lines:
        if '$$' in line:
            if inside_latex_block:
                # End of LaTeX block
                inside_latex_block = False
                latex_block.append(line.replace('$$', '').strip())
                latex_expr = '\n'.join(latex_block)
                converted_expr = latex_to_text(latex_expr)
                converted_lines.append('    ' + converted_expr)
                latex_block = []
            else:
                # Start of LaTeX block
                inside_latex_block = True
                latex_block.append(line.replace('$$', '').strip())
        elif inside_latex_block:
            latex_block.append(line.strip())
        else:
            converted_lines.append(line)
    
    return '\n'.join(converted_lines)
def getpagebyname(filename: str):
    """
    Extracts the page number from a filename like "page_1.png" and returns it as an integer.
    """
    match = re.search(r"page_(\d+)\.png", filename)
    if match:
        return match.group(1)
    else:
        return "1"  # Default to page 1 if no match is found
def replace_numbers_with_tags(text, prefix_index, candidates):
    # Define the regex pattern to match [number]
    pattern = r'\[(\d+)\]'
    
    # Define the replacement function
    def replace_with_tag(match):
        number = match.group(1)
        can = candidates[int(number)-1]
        if 'metadata' in can['node']:
            if 'cite_pdf' in can['node']['metadata'] and can['node']['metadata']["cite_pdf"]:
                pdf_url = can['node']['metadata']["cite_pdf"]
                return f'[\\[{number}\\]]({pdf_url}&index={prefix_index}&number={number})'
            elif 'duong_dan' in can['node']['metadata'] and can['node']['metadata']["duong_dan"]:
                site_url = can['node']['metadata']["duong_dan"]
                return f'[\\[{number}\\]]({site_url})'
        else:
            return ''
    
    # Use re.sub with the pattern and replacement function
    result = re.sub(pattern, replace_with_tag, text)
    return result

def get_text_after_double_newline(text):
  """Extracts text after two consecutive newline characters.

  Args:
    text: The input string.

  Returns:
    The text after two consecutive newline characters, or the original 
    string if not found.
  """
  split_text = text.split('\n\n', 2)
  return split_text[2] if len(split_text) > 2 else text

def build_prompt(query: str, titles: list[str]) -> str:
    """
    Builds a prompt based on the given query and a list of titles.

    Args:
        query (str): The user's query.
        titles (List[str]): A list of titles representing the current section hierarchy.

    Returns:
        str: The constructed prompt.
    """

    if not titles:
        return query

    prompt = "Tôi đang viết "

    if len(titles) == 1:
        prompt += f"ở phần '{titles[0]}'. \n"
    else:
        for i, title in enumerate(titles):
            if i == 0:
                prompt += f"ở phần '{title}' "
            elif i == len(titles) - 1:
                prompt += f"và đang viết về mục nhỏ '{title}'. \n"
            else:
                prompt += f"và đang viết mục '{title}'. \n"

    prompt += query
    return prompt
