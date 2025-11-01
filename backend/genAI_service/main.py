from fastapi import FastAPI
from backend.genAI_service.schemas.soap_schema import TranscriptRequest, SoapResponse
from backend.genAI_service.soap_generation.generate import SOAPGeneration
from backend.genAI_service.soap_generation.helpers import EnvAPIKeyRepository
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",  # Optional — some browsers resolve differently
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,  # list of allowed origins
    allow_credentials=True,
    allow_methods=["*"],    # allow all HTTP methods (GET, POST, etc.)
    allow_headers=["*"],    # allow all headers
)


secrets_repo = EnvAPIKeyRepository()

soap_generation = SOAPGeneration(openai_key=secrets_repo.get_openai_key(), openrouter_key=secrets_repo.get_openrouter_key(), pinecone_api_key=secrets_repo.get_pinecone_api_key())

@app.post("/generate-soap", response_model=SoapResponse)
def generate_soap_note(request: TranscriptRequest) -> SoapResponse:
    """
    Generate a structured soap note from a raw transcript using the selected model (e.g., GPT-4o or Mistral).

    Args:
        request (TranscriptRequest): Input containing the doctor-patient transcript.

    Returns:
        SoapResponse: A validated SOAP note with Subjective, Objective, Assessment, and Plan fields.
    """
    soap_note = soap_generation.generate_soap_from_transcript(request.transcript, request.model_id)
    return SoapResponse(**soap_note) # take my dict, unpack it into keyword arguments, and validate/serialize it as a Pydantic model.
