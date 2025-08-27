from langchain_openai import ChatOpenAI
from langchain.prompts import ChatPromptTemplate
from langchain.output_parsers import StructuredOutputParser
from backend.search.constants import KeywordLLMResponseSchema

class KeywordRetrieval:
    def __init__(self, openai_key: str):
        self.llm = ChatOpenAI(model="gpt-4o", api_key=openai_key, temperature=0)
        self.prompt = ChatPromptTemplate.from_messages(
            [
                ("system", 
                """You are a medical information extractor. Your job is to read the following doctor-patient conversation and extract relevant keywords for each entity type.

                Entity Types:
                - PRESENT SYMPTOM
                - PRESENT DISEASE
                - ABSENT SYMPTOM
                - ABSENT DISEASE
                - FAMILY DISEASE
                - PAST DISEASE
                - UNKNOWN DISEASE
                - UNKNOWN SYMPTOM

                Instructions:
                - For each type, extract keywords or short phrases based only on the conversation.
                - Each value must be a JSON array of strings (e.g., ["fever","cough"]).
                - Never place annotations outside quotes. Write "vomiting (initially)" or just "vomiting".
                - If no information is found for a category, return an empty list [].
                - Do not guess or hallucinate.
                - Do not include the same term in both PRESENT and ABSENT; choose the final/confirmed status.
                - Output must be in this JSON format:
                {format_instructions}
                """),
                        ("human", 
                        """Conversation:
                {conversation}

                Now extract the keywords based on the entity types.""")
            ]
        )

        response_schemas = [
            KeywordLLMResponseSchema.PRESENT_SYMPTOM.value,
            KeywordLLMResponseSchema.PRESENT_DISEASE.value,
            KeywordLLMResponseSchema.ABSENT_SYMPTOM.value,
            KeywordLLMResponseSchema.ABSENT_DISEASE.value,
            KeywordLLMResponseSchema.FAMILY_DISEASE.value,
            KeywordLLMResponseSchema.PAST_DISEASE.value,
            KeywordLLMResponseSchema.UNKNOWN_DISEASE.value,
            KeywordLLMResponseSchema.UNKNOWN_SYMPTOM.value,
        ]

        self.output_parser = StructuredOutputParser.from_response_schemas(response_schemas)
        self.format_instructions = self.output_parser.get_format_instructions(only_json=True)

    
    def generate(self, transcript: str) -> dict:
        formatted_messages = self.prompt.format_messages(
            conversation=transcript,
            format_instructions=self.format_instructions
        )    
    
        response = self.llm.invoke(formatted_messages)
        print(response.content)
        return self.output_parser.parse(response.content)