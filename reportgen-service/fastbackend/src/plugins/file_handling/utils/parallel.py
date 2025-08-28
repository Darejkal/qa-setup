from concurrent.futures import ProcessPoolExecutor, _base
import pydantic
import typing as tp


class ProcessTask(pydantic.BaseModel):
    task: tp.Callable
    kwargs: tp.Optional[tp.Dict[str, tp.Any]] = None


def process_tasks_submit(*task_dicts):
    tasks = [ProcessTask.model_validate(item) for item in task_dicts]
    results = []
    with ProcessPoolExecutor() as executor:
        running_tasks: tp.List[_base.Future] = []
        for tk in tasks:
            tk_kwargs = tk.kwargs if tk.kwargs else {}
            running_tasks.append(executor.submit(tk.task, **tk_kwargs))
    for rt in running_tasks:
        try:
            results.append(rt.result())
        except Exception as e:
            for item in running_tasks:
                try:
                    item.cancel()
                except:
                    pass
            raise e
    return results
