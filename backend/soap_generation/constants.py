from enum import Enum
from langchain.output_parsers import ResponseSchema

class LLMResponseSchema(Enum):
    SUBJECTIVE = ResponseSchema(name="Subjective", description="""The patient's personal experience or complaints. This includes symptoms they describe, 
        medical history, pain characteristics, duration, and lifestyle factors. Do not include objective findings or test results. 
        If no relevant information is available for this section, return: 'No information found'"""
    )
    OBJECTIVE = ResponseSchema(name="Objective", description="""Measurable or observed information gathered by the clinician. This includes vital signs, 
        physical exam findings, lab tests, imaging results, and observable symptoms. Do not include the patient’s own descriptions.
        If no relevant information is available for this section, return: 'No information found'""" 
    )
    ASSESSMENT = ResponseSchema(name="Assessment", description="""The clinician’s impression or diagnosis based on the subjective and objective data. 
        This may include a definitive diagnosis, possible conditions (differential diagnoses), or a clinical judgment. 
        Only include what is stated or clearly implied in the conversation.
        If no relevant information is available for this section, return: 'No information found'"""
    )
    PLAN = ResponseSchema(name="Plan", description="""The recommended next steps as discussed by the doctor. This includes prescribed medications, 
        diagnostic tests, referrals, follow-up plans, lifestyle advice, and emergency instructions. Only include what's explicitly mentioned.
        If no relevant information is available for this section, return: 'No information found'"""
    )