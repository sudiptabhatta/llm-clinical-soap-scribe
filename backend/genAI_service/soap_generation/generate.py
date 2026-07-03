from langchain_openai import ChatOpenAI
from langchain.prompts import ChatPromptTemplate
from backend.genAI_service.soap_generation.constants import LLMResponseSchema
from langchain.output_parsers import StructuredOutputParser
from sentence_transformers import SentenceTransformer
from pinecone import Pinecone
from backend.genAI_service.search.information_retrieval import BaseRAG

class SOAPGeneration:
    def __init__(self, openai_key: str, openrouter_key: str, pinecone_api_key: str):
        self.pc = Pinecone(api_key=pinecone_api_key) # Initialize a Pinecone client with API key
        self.index = self.pc.Index("medisoap-data-index") # Connect to an existing index
        self.embedding_model = SentenceTransformer("pritamdeka/S-PubMedBERT-MS-MARCO") # Load the biomedical sentence embedding model
        self.rag = BaseRAG(model=self.embedding_model, index=self.index, namespace="medisoap")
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
                    """Here are SOAP notes generated from previous doctor-patient conversations that are similar to the one below.
Use these examples only as clinical documentation style and structure guidance. Do not copy facts from them unless they are explicitly present in the current conversation.

{context}

Doctor-Patient Conversation:

                {conversation}
                """
                ) # The human role is used for providing user input
            ]
        )
        response_schemas = [LLMResponseSchema.SUBJECTIVE.value, LLMResponseSchema.OBJECTIVE.value, LLMResponseSchema.ASSESSMENT.value, LLMResponseSchema.PLAN.value]
        self.output_parser = StructuredOutputParser.from_response_schemas(response_schemas)
        self.format_instructions = self.output_parser.get_format_instructions(only_json=True) # Gets JSON structure hints
        self.model_map = {
            "gpt-4o": ChatOpenAI(model="gpt-4o", api_key=openai_key, temperature=0),
            "mistral": ChatOpenAI(model="mistral:7b-instruct", api_key="ollama", base_url="http://192.168.1.69:11434/v1", temperature=0)
        }

    def generate_soap_from_transcript(self, transcript: str, model_id: str) -> dict:
        """
        Generate a structured SOAP note from a doctor-patient conversation transcript 
        using an LLM with Retrieval-Augmented Generation (RAG)..
        This Retrieves top-k relevant medical summaries from the Pinecone vector database
        using the transcript as the query, formats the transcript together with the retrieved
        context into a structured prompt, calls the specified LLM (GPT-4o via OpenAI or Mistral
        via Ollama/OpenRouter), parses the model's output into a structured dictionary containing
        the four SOAP components.

        Args:
            transcript (str): The raw text of the doctor-patient conversation.
            model_id (str): The identifier for the LLM backend ("gpt-4o" or "mistral").

        Returns:
            dict: A dictionary containing the SOAP note with the following keys:
                - "Subjective" (str): Patient-reported symptoms and experiences.
                - "Objective" (str): Clinician observations, vital signs, or test results.
                - "Assessment" (str): The clinician's interpretation or diagnosis.
                - "Plan" (str): Recommended treatment, follow-up, or next steps. 
        """

        llm = self.model_map.get(model_id)

        # Get top-k relevant summaries (context)
        retrieved_contexts = self.rag.query(query_string=transcript, k=3)

        # format context
        context = self.rag.create_baseline_rag_prompt_section(retrieval_contexts=retrieved_contexts)
        
        messages = self.prompt.format_messages(context=context, conversation=transcript, format_instructions=self.format_instructions)

        # llm call
        response = llm.invoke(messages)

        soap_output = self.output_parser.parse(response.content)

        return soap_output
