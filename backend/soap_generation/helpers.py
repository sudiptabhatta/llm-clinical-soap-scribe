from dotenv import load_dotenv 
import os

# Load environment variables from a .env file
load_dotenv()

def get_llm_api_key() -> str:
    """
    This function retrieves the LLM API key from the env var

    Returns:
        the api key as a string
    
    Raises:
        Exception when no env var is set
    """
    openai_key = os.getenv("OPENAI_API_KEY")
    if openai_key == None:
        raise Exception("No API key is set.")
    return openai_key
