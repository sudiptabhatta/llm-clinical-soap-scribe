import os
import pandas as pd
from sentence_transformers import SentenceTransformer
from pinecone import Pinecone
from tqdm import tqdm


# load and prepare documents for RAG pipeline which returns a list of dictionaries.
def ingest_pubmed_data(shorter_abstract_path: str, abstract_path: str) -> list[dict]:
    # Load files into a list of dictionaries
    data = []
    for i in range(1, 32690):
        try:
            with open(os.path.join(shorter_abstract_path, f"abst_{i}.txt"), "r", encoding="utf-8") as f:
                shorter_abstract = f.read().strip()
            with open(os.path.join(abstract_path, f"abstract_{i}.txt"), "r", encoding="utf-8") as f:
                abstract = f.read().strip()
            data.append({
                "id": i,
                "shorter_abstract": shorter_abstract,
                "abstract": abstract,
            })
        except FileNotFoundError:
            # Skip if any file in the set is missing
            continue        

    return data



def embed_and_store_pubmed(data: list[dict], pinecone_api_key: str, pinecone_index_name: str, namespace: str = "pubmed") -> None:
    # Initialize a Pinecone client with API key
    pc = Pinecone(api_key=pinecone_api_key)

    # Connect to an existing index
    index = pc.Index(pinecone_index_name)

    # Load the biomedical sentence embedding model
    model = SentenceTransformer("pritamdeka/S-PubMedBERT-MS-MARCO")

    # Upsert data in batches for speed
    batch_size = 64
    for i in tqdm(range(0, len(data), batch_size)):
        # Get batch of data
        batch = data[i:i + batch_size]

        texts = []
        ids = []
        summaries = []
        for item in batch:
            texts.append(item["abstract"])
            ids.append(f"doc_{item['id']}")
            summaries.append(item["shorter_abstract"])

        # Generate embeddings
        embeddings = model.encode(texts)

        # Format vectors for Pinecone upsert
        vectors = []
        for j in range(len(batch)):

            vector = {
                    "id": ids[j],
                    "values": embeddings[j],
                    "metadata": {
                        "summary": summaries[j],
                        "source": "sumpubmed"
                    }
                }
            
            vectors.append(vector)

        # Upsert to Pinecone
        index.upsert(vectors=vectors, namespace=namespace)