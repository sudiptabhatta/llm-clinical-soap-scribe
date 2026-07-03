from pydantic import BaseModel

class TranscriptRequest(BaseModel):
    """
    Schema for the transcript input.
    Attributes:
        transcript (str): The raw doctor-patient conversation text.
        model_id (str): Identifier of the language model to use for SOAP note generation. Example values: "gpt-4o", "mistral".
    """
    transcript: str
    model_id: str

class SoapResponse(BaseModel):
    """
    Schema for the SOAP note response.
    Attributes:
        Subjective (str): Patient-reported symptoms.
        Objective (str): Clinician observations and test results.
        Assessment (str): Doctor's interpretation/diagnosis.
        Plan (str): Recommended treatment or next steps.
    """
    Subjective: str
    Objective: str
    Assessment: str
    Plan: str