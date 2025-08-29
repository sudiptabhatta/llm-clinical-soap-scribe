from langchain_openai import ChatOpenAI
from langchain.prompts import ChatPromptTemplate
from backend.soap_generation.constants import LLMResponseSchema
from langchain.output_parsers import StructuredOutputParser

class SOAPGeneration:
    def __init__(self, openai_key: str):
        self.llm = ChatOpenAI(model="gpt-4o", api_key=openai_key, temperature=0)
        self.prompt = ChatPromptTemplate.from_messages(
            [
                (
                    "system",
                    """You are a medical scribe. Convert the following patient-doctor conversation into a SOAP note (Subjective, Objective, Assessment, Plan).
                    
                    Instructions:
                    - Do NOT add any information that is not explicitly mentioned in the input.
                    - If a section has no relevant information, return: "No information found".
                    - Respond in the following JSON format:

                {format_instructions}
                """
                ), # The system role is used to define the model behavior, here indicating that the model should behave like a medical scribe.
                (
                    "human",
                    """Doctor-Patient Conversation:

                {conversation}
                """
                ) # The human role is used for providing user input
            ]
        )
        response_schemas = [LLMResponseSchema.SUBJECTIVE.value, LLMResponseSchema.OBJECTIVE.value, LLMResponseSchema.ASSESSMENT.value, LLMResponseSchema.PLAN.value]
        self.output_parser = StructuredOutputParser.from_response_schemas(response_schemas)
        self.format_instructions = self.output_parser.get_format_instructions(only_json=True) # Gets JSON structure hints

    def generate_soap_from_transcript(self, transcript: str) -> dict:
        """
        Generate a structured SOAP note from a doctor-patient conversation transcript.
        This method formats the input transcript using a predefined prompt template,
        calls the configured LLM (GPT-4o) and parses the model's response into
        a structured dictionary with the four SOAP components.

        Args:
            transcript (str): The raw text of the doctor-patient conversation.

        Returns:
            dict: A dictionary containing the SOAP note with the following keys:
                - "Subjective" (str): Patient-reported symptoms and experiences.
                - "Objective" (str): Clinician observations, vital signs, or test results.
                - "Assessment" (str): The clinician's interpretation or diagnosis.
                - "Plan" (str): Recommended treatment, follow-up, or next steps. 
        """
        messages = self.prompt.format_messages(conversation=transcript, format_instructions=self.format_instructions)

        # llm call
        response = self.llm.invoke(messages)

        soap_output = self.output_parser.parse(response.content)

        return soap_output