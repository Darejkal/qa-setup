import sys
import os
import dotenv
dotenv.load_dotenv()
sys.path.append(os.path.dirname(os.path.dirname(__file__)))
from .api import get_fastapi_router