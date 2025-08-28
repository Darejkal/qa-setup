from googlesearch import search
import logging

import primp
from concurrent.futures import ProcessPoolExecutor

logger = logging.getLogger(__name__)


def run_io_tasks_in_parallel(tasks, task_kwargs=None):
    results = []
    with ProcessPoolExecutor() as executor:
        if task_kwargs:
            running_tasks = [
                executor.submit(t, **tk) for t, tk in zip(tasks, task_kwargs)
            ]
        else:
            running_tasks = [executor.submit(task) for task in tasks]
        for running_task in running_tasks:
            results.append(running_task.result())
    return results


def fetch_page_content(url):
    """
    Fetch the HTML content of an URL.
    """
    try:
        response = primp.Client(impersonate="chrome_131").get(url)
        if response.status_code == 200:
            try:
                result = str(response.text_markdown)
            except Exception as e:
                result = str(response.content)
            return {"url": url, "text": result}
        else:
            return {"url": url, "text": ""}
    except Exception as e:
        logger.warning(e)
        return {"url": url, "text": ""}


def websearch(text: str):
    search_results = list(search(text, lang="vi", num_results=10, advanced=True))
    result = [
        {
            "text": f"{doc.title}\n{doc.description}",
            "metadata": {"source": "internet", "duong_dan": doc.url},
        }
        for doc in search_results
    ]
    return result
