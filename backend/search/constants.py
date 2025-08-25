from enum import Enum
from langchain.output_parsers import ResponseSchema

class KeywordLLMResponseSchema(Enum):
    PRESENT_SYMPTOM = ResponseSchema(name="PRESENT SYMPTOM", description="""Array of strings: symptoms the patient currently reports.""")
    PRESENT_DISEASE = ResponseSchema(name="PRESENT DISEASE", description="""Array of strings: diseases currently diagnosed or confirmed.""")
    ABSENT_SYMPTOM = ResponseSchema(name="ABSENT SYMPTOM", description="""Array of strings: symptoms explicitly denied by the patient or ruled out.""")
    ABSENT_DISEASE = ResponseSchema(name="ABSENT DISEASE", description="""Array of strings: diseases explicitly ruled out.""")
    FAMILY_DISEASE = ResponseSchema(name="FAMILY DISEASE", description="""Array of strings: family history diseases mentioned.""")
    PAST_DISEASE = ResponseSchema(name="PAST DISEASE", description="""Array of strings: past diseases/conditions from history.""")
    UNKNOWN_DISEASE = ResponseSchema(name="UNKNOWN DISEASE", description="""Array of strings: diseases mentioned with uncertainty (e.g., "possible", "suspected").""")
    UNKNOWN_SYMPTOM = ResponseSchema(name="UNKNOWN SYMPTOM", description="""Array of strings: symptoms mentioned with uncertainty or unclear status.""")
