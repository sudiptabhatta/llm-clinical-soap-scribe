import os
from tqdm import tqdm
from sentence_transformers import SentenceTransformer
from pinecone import Pinecone
from dotenv import load_dotenv
import pandas as pd

load_dotenv()

def ingest_medisoap_data(train_set_path: str) -> list[dict]:
    df = pd.read_csv(train_set_path)
    data = []

    for i, row in df.iterrows():
        input_string = row["data"]

        # extract the transcript between [INST] and [/INST]
        inst_start = input_string.find("[INST]") + len("[INST]")
        inst_end = input_string.find("[/INST]")
        transcript = input_string[inst_start:inst_end].strip()
        
        # Extracts the SOAP section after [/INST] and before </s>
        soap_section = input_string.split("[/INST]")[1].split("</s>")[0].strip()

        # Expected order: S: s1 O: s2 A: s3 P s4
        s_start = soap_section.find("S:") + 2
        o_start = soap_section.find("O:")
        a_start = soap_section.find("A:")
        p_start = soap_section.find("P:")

        s = soap_section[s_start:o_start].strip()
        o = soap_section[o_start + 2:a_start].strip()
        a = soap_section[a_start + 2:p_start].strip()
        p = soap_section[p_start + 2:].strip()

        soap = f"Subjective: {s}\nObjective: {o}\nAssessment: {a}\nPlan: {p}"

        # Append parsed data object to the data list
        data.append({
            "id": i,
            "transcript": transcript,
            "soap": soap
        })
    
    return data


def embed_and_store_medisoap(data: list[dict], model, index, namespace: str = "medisoap") -> None:
    # Upsert data in batches for speed
    batch_size = 64

    for i in tqdm(range(0, len(data), batch_size)):
        # Get batch of data
        batch = data[i:i + batch_size]

        transcripts = []
        ids = []
        soaps = []
        for item in batch:
            transcripts.append(item["transcript"])
            ids.append(f"doc_{item['id']}")
            soaps.append(item["soap"])

        # Generate embeddings
        embeddings = model.encode(soaps)

        # Format vectors for Pinecone upsert
        vectors = []
        for j in range(len(batch)):
            vector = {
                    "id": ids[j],
                    "values": embeddings[j],
                    "metadata": {
                        "transcript": transcripts[j],
                        "summary": soaps[j],
                        "source": "medisoap"
                    }
                }
            
            vectors.append(vector)

        # Upsert to Pinecone
        index.upsert(vectors=vectors, namespace=namespace)

if __name__ == "__main__":
    train_set_path = "../data/MediSOAP/data/train_llama_formatted.csv"
    data = ingest_medisoap_data(train_set_path)

    # Initialize a Pinecone client with API key
    pc = Pinecone(api_key=os.getenv("PINECONE_API_KEY"))

    # Connect to an existing index
    index = pc.Index("medisoap-data-index")

    # Load the biomedical sentence embedding model
    embedding_model = SentenceTransformer("pritamdeka/S-PubMedBERT-MS-MARCO")

    embed_and_store_medisoap(data=data, model=embedding_model, index=index)
