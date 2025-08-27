import os
from tqdm import tqdm
from sentence_transformers import SentenceTransformer
from pinecone import Pinecone
from dotenv import load_dotenv

load_dotenv()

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



def embed_and_store_pubmed(data: list[dict], model, index, namespace: str = "pubmed") -> None:
    # Upsert data in batches for speed
    batch_size = 64

    for i in tqdm(range(0, len(data), batch_size)):
        # Get batch of data
        batch = data[i:i + batch_size]

        long_summaries = []
        ids = []
        short_summaries = []
        for item in batch:
            long_summaries.append(item["abstract"])
            ids.append(f"doc_{item['id']}")
            short_summaries.append(item["shorter_abstract"])

        # Generate embeddings
        embeddings = model.encode(short_summaries)

        # Format vectors for Pinecone upsert
        vectors = []
        for j in range(len(batch)):
            vector = {
                    "id": ids[j],
                    "values": embeddings[j],
                    "metadata": {
                        "summary": long_summaries[j],
                        "source": "sumpubmed"
                    }
                }
            
            vectors.append(vector)

        # Upsert to Pinecone
        index.upsert(vectors=vectors, namespace=namespace)


if __name__ == "__main__":
    shorter_abstract_path = "../data/sumpubmed/shorter_abstract"
    abstract_path = "../data/sumpubmed/abstract"
    data = ingest_pubmed_data(shorter_abstract_path, abstract_path)

    # Initialize a Pinecone client with API key
    pc = Pinecone(api_key=os.getenv("PINECONE_API_KEY"))

    # Connect to an existing index
    index = pc.Index("pubmed-data-index")

    # Load the biomedical sentence embedding model
    embedding_model = SentenceTransformer("pritamdeka/S-PubMedBERT-MS-MARCO")

    embed_and_store_pubmed(data=data, model=embedding_model, index=index)