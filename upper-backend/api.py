import logging
import sys
logger = logging.getLogger(__name__)

logging.basicConfig(
    stream=sys.stdout,
    level=logging.DEBUG,
    format=(
        "%(process)d |"
        "%(filename)s: "
        "%(levelname)s: "
        "%(funcName)s(): "
        "%(lineno)d:\t"
        "%(message)s"
    ),
)

import requests
import tempfile
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse

from models.chatrequest import ChatRequest
from models.chatresponse import ChatResponse
from models.followupquestionsrequest import FollowUpQuestionsRequest

from typing import List
from dotenv import load_dotenv
import os
from models.chatsettings import ChatSettings, ChatConfig
from utils import getpagebyname, replace_numbers_with_tags, get_text_after_double_newline, build_prompt, convert_latex_in_markdown
from fastapi.middleware.cors import CORSMiddleware  # Import CORSMiddleware
from pydantic import BaseModel, create_model, Field

# Load environment variables from .env file
load_dotenv()

# Access the environment variables
BACKEND_API = os.getenv("BACKEND_API")
PARSE_API_URL = os.getenv("PARSE_API_URL")
GRAPH_API_URL = os.getenv("GRAPH_API_URL")
AUTH_ENDPOINT= os.getenv("AUTH_ENDPOINT")

chat_settings = ChatSettings()
chat_config = ChatConfig()

class BasicModel(BaseModel):
    @classmethod
    def with_fields(cls,model_name, **field_definitions):
        return create_model(model_name, __base__=cls, **field_definitions)
    
SettingAttributeRequest = BasicModel.with_fields(
    model_name="SettingAttributeRequest",
    **{
        k: (type(v), Field(default=v, example=v))
        for k, v in chat_config.__dict__.items()
    }
)

app = FastAPI()
# Configure CORS to allow all origins
app.add_middleware(CORSMiddleware, 
    allow_origins=["*"],  # Allow all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allow all methods
    allow_headers=["*"],  # Allow all headers
)
@app.post("/chat")
async def chat(request: Request, chat_request: ChatRequest): 
    try:
        if chat_request.more_context:
            chat_request.query = build_prompt(chat_request.query, chat_request.more_context)  
        req_body=await request.json()      
        response = requests.post(f"{BACKEND_API}/chat", json={**req_body,"query":chat_request.query})
        response.raise_for_status()
        response = response.json()

        response_answer = response['response']
        candidates=response['nodes']
        for can in candidates:
            if 'metadata' in can['node']:
                if "cite" in can['node']['metadata']:
                    can['node']['metadata']["cite"] = get_text_after_double_newline(can['node']['metadata']["cite"])

                if "chapter" in can['node']['metadata']:
                    page = getpagebyname(can['node']['metadata']["chapter"])
                else:
                    page = "1"
                    
                can['node']['metadata']["page"] = int(page)

                if "child_hash" in can['node']['metadata']:
                    child_hash = can['node']['metadata']["child_hash"]

                    # Construct full URLs
                    full_png_url = f"{PARSE_API_URL}/v2/file/{child_hash}"

                    # Update metadata
                    can['node']['metadata']["cite_page"] = full_png_url

                if "parent_hash" in can['node']['metadata']:
                    parent_hash = can['node']['metadata']["parent_hash"]

                    # Construct full URLs
                    full_pdf_url = f"{PARSE_API_URL}/v2/file/{parent_hash}#page="+page

                    # Update metadata
                    can['node']['metadata']["cite_pdf"] = full_pdf_url
            
            can['node'] = {'metadata':can['node']['metadata']}
        response = convert_latex_in_markdown(response_answer)
        response = replace_numbers_with_tags(response, chat_settings.prefix_index, candidates)
        #response.raise_for_status()
        return ChatResponse(nodes=[can for can in candidates],response=response)
    except requests.exceptions.RequestException as e:
        raise HTTPException(status_code=500, detail=f"Error calling backend API: {e}")


@app.post("/followup_questions")
def followup_questions(request:FollowUpQuestionsRequest)->List[str]:
    questions = question_generator(request=request,api_url=GRAPH_API_URL+"/v1/question_generator",api_key=None)
    
    # trim "- " at the start of each question
    questions = [question.lstrip('- ').strip() for question in questions]

    return questions

def question_generator(api_url: str, api_key: str, request: FollowUpQuestionsRequest) -> List[str]:
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {api_key}"
    }
    request_data = FollowUpQuestionsRequest(
        model= "gpt-4o-mini",
        question_history= request.question_history,
        question_count= request.question_count
    )
    response = requests.post(api_url, headers=headers, json=request_data.model_dump())
    if response.ok:
        return response.json()
    else:
        raise Exception(f"API request failed with status code {response.status_code}: {response.text}")

def check_auth(request: Request):
    token = request.headers.get('Authorization')
    headers = {
        "Content-Type": "application/json",
        "Authorization": token
    }

    response = requests.get(AUTH_ENDPOINT, headers=headers, verify=False)

    if (response.status_code != 200):
        raise HTTPException(status_code=401, detail=f"Unauthorized")

    return JSONResponse("ok")

@app.get("/settings1")
async def get_settings1(request: Request):
    """
    Get the current chat settings from the backend API.
    """
    try:
        response = requests.get(f"{BACKEND_API}/v1/config")
        response.raise_for_status()
        settings_data = response.json()
        return JSONResponse(settings_data)
    except requests.exceptions.RequestException as e:
        raise HTTPException(status_code=500, detail=f"Error fetching settings from backend API: {e}")

@app.get("/settings")
async def get_settings(request: Request):
    """
    Get the current chat settings from the backend API.
    """
    try:
        response = requests.get(f"{BACKEND_API}/v1/config")
        response.raise_for_status()
        settings_data = response.json()
        return JSONResponse(settings_data)
    except requests.exceptions.RequestException as e:
        raise HTTPException(status_code=500, detail=f"Error fetching settings from backend API: {e}")

@app.patch("/settings")
async def update_settings(settings: SettingAttributeRequest):
    """
    Update the chat settings on the backend API.
    """
    try:
        response = requests.patch(f"{BACKEND_API}/v1/config", json=settings.model_dump())
        response.raise_for_status()
        response = requests.get(f"{BACKEND_API}/v1/config")
        response.raise_for_status()
        updated_settings = response.json()
        return JSONResponse(updated_settings)
    except requests.exceptions.RequestException as e:
        raise HTTPException(status_code=500, detail=f"Error updating settings on backend API: {e}")

# @app.middleware("http")
# async def check_auth(request: Request, call_next):
#
#     token = request.headers.get('Authorization')
#     headers = {
#         "Content-Type": "application/json",
#         "Authorization": token
#     }
#
#     response = requests.get(AUTH_ENDPOINT, headers=headers, verify=False)
#
#     if (response.status_code != 200):
#         return JSONResponse("Unauthorized")
#
#     response = await call_next(request)
#     return response

@app.get("/ping")
async def ping(request: Request):

    return JSONResponse("pong")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001, workers=4)
