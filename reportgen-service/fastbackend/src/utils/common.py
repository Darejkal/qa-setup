import logging
from datetime import datetime, timezone
import timeit
from contextlib import contextmanager
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor

import unicodedata
import re
import typing as tp
import uuid


def slugify(value, allow_dots=True, allow_unicode=True):
    value = str(value)
    if allow_unicode:
        value = unicodedata.normalize("NFKC", value)
    else:
        value = (
            unicodedata.normalize("NFKD", value)
            .encode("ascii", "ignore")
            .decode("ascii")
        )
    if allow_dots:
        value = re.sub(r"[^\w\s\.-]", "", value.lower())
    else:
        value = re.sub(r"[^\w\s-]", "", value.lower())
    return re.sub(r"[-\s]+", "-", value).strip("-_")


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


def run_io_tasks_in_threads(tasks, task_kwargs=None):
    results = []
    with ThreadPoolExecutor() as executor:
        if task_kwargs:
            running_tasks = [
                executor.submit(t, **tk) for t, tk in zip(tasks, task_kwargs)
            ]
        else:
            running_tasks = [executor.submit(task) for task in tasks]
        for running_task in running_tasks:
            results.append(running_task.result())
    return results


@contextmanager
def log_time(title: tp.Optional[str] = None):
    logger = logging.getLogger(__name__)
    start = timeit.default_timer()

    utc_start = str(datetime.now(timezone.utc))

    yield

    stop = timeit.default_timer()
    logger.debug("\n")
    if title:
        logger.debug(title)
    logger.debug("Start Time: " + utc_start)
    logger.debug("End Time: " + str(datetime.now(timezone.utc)))
    logger.debug("Duration: " + str(stop - start))
    logger.debug("\n")


from functools import wraps
import json


def response_dump_json(func):
    @wraps(func)
    def _func(*args, **kwargs):
        for item in func(*args, **kwargs):
            yield (json.dumps(item) + "\n").encode()

    return _func
