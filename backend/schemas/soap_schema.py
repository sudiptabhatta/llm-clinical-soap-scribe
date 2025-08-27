from pydantic import BaseModel

class TranscriptRequest(BaseModel):
    transcript: str


class SoapResponse(BaseModel):
    Subjective: str
    Objective: str
    Assessment: str
    Plan: str