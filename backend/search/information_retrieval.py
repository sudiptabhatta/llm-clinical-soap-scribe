class BaseRAG:
    def __init__(self, model, index, namespace: str = "pubmed") -> None:
        self.index = index
        self.model = model
        self.namespace = namespace
    
    def query(self, query_string: str, k: int = 5) -> list[str]:
        query_embedding = self.model.encode(query_string).tolist()

        # Search with a query vector which will retrieve top-k matches in a namespace
        top_k_matches = self.index.query(
            vector=query_embedding,
            top_k=k,
            include_metadata=True,
            namespace=self.namespace,
        )

        
        shorter_abstracts = []
        for match in top_k_matches.get('matches', []):
            metadata = match.get('metadata', {})
            shorter_abstract = metadata.get('summary', None)
            print(match.get("id", "no id"))
            if shorter_abstract:
                shorter_abstracts.append(shorter_abstract)
        
        return shorter_abstracts


    def create_baseline_rag_prompt_section(self, retrieval_contexts: list) -> str:
        formatted_retrieval_contexts = []
        for i, abstract in enumerate(retrieval_contexts):
            formatted_retrieval_contexts.append(f"{i+1}. {abstract}")
        
        return "\n".join(formatted_retrieval_contexts)


    