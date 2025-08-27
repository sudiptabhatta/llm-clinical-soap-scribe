from fastapi import FastAPI
from backend.schemas.soap_schema import TranscriptRequest, SoapResponse
from backend.soap_generation.generate import SOAPGeneration
from backend.soap_generation.helpers import get_llm_api_key

app = FastAPI()

soap_generation = SOAPGeneration(openai_key=get_llm_api_key())

@app.post("/generate-soap", response_model=SoapResponse)
def generate_soap_note(request: TranscriptRequest) -> SoapResponse:
    soap_note = soap_generation.generate_soap_from_transcript(request.transcript)
    return SoapResponse(**soap_note) # take my dict, unpack it into keyword arguments, and validate/serialize it as a Pydantic model.