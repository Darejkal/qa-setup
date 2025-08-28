import typing as tp
from functools import wraps
import logging
import traceback

logger = logging.getLogger(__name__)
P = tp.ParamSpec("P")
V = tp.TypeVar("V")


def retrying(
    func: tp.Callable[P, V],
    num_retries=5,
    call_on_exception: tp.Optional[tp.Callable] = None,
) -> tp.Callable[P, V]:
    @wraps(func)
    def _retried_func(*args, **kwargs):
        tried = num_retries
        while True:
            try:
                return func(*args, **kwargs)
            except Exception as e:
                tried -= 1
                logger.warning(traceback.format_exc())
                if call_on_exception:
                    call_on_exception()
                if tried == 0:
                    raise e

    return _retried_func
