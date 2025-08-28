# Report gen service
This git repository contains the backend for report gen service. 

## Report gen

Main code for report gen can be found in /src/fastbackend/main.py.

## Text2sql Plugin

Text2sql plugin code for report gen can be found under module /src/plugins/llama_text2sql.

APIs under text2sql does not follow the report gen's ChatSettings singleton.

## Common packages

Common packages that is abstracted for reusability can be found under /src/lib

# Todo
## Quality of lifes update
- Auto import celery and fastapi routes from plugins
- Listen to event changes in Mongo
