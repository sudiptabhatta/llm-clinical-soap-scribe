from dotenv import load_dotenv 
import os

# Load environment variables from a .env file
load_dotenv()

def get_llm_api_key():
    openai_key = os.getenv("OPENAI_API_KEY")
    return openai_key