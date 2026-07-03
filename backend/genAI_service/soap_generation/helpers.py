from dotenv import load_dotenv 
import os

# Load environment variables from a .env file
load_dotenv()

# Define a class to encapsulate API key retrieval from environment variables
class EnvAPIKeyRepository:
    def get_openai_key(self) -> str:
        return os.getenv("OPENAI_API_KEY")

    def get_openrouter_key(self) -> str:
        return os.getenv("OPENROUTER_API_KEY")

    def get_pinecone_api_key(self) -> str:
        return os.getenv("PINECONE_API_KEY")