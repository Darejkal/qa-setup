import primp
import logging
import pydantic
logger = logging.getLogger(__name__)


class FetchPageResponse(pydantic.BaseModel):
    content: str
    content_type: str


def fetch_page_content(url):
    '''
    Fetch the HTML content of an URL.
    This should not be treated as a context window tool.
    '''
    try:
        response = primp.Client(impersonate="chrome_131").get(url)
        if response.status_code == 200:
            try:
                return str(response.json())
            except:

                try:
                    result = str(response.text_markdown)
                except Exception as e:
                    result = str(response.content)
                return FetchPageResponse(
                    content=result,
                    content_type="text/plain"
                )
        else:
            return f"Failed to fetch page content. Status code: {response.status_code}"
    except Exception as e:
        logger.warning(e)
        return f"An error occurred: {e}. Probably connection issue."
