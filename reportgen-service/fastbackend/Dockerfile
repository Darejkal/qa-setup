FROM python:3.10
WORKDIR /app
RUN pip install --no-cache-dir poetry
COPY ./src/pyproject.toml ./src/poetry.lock /app/
RUN poetry config virtualenvs.create false
RUN --mount=type=cache,target=/root/.cache/pip poetry install --no-root