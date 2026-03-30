# tools/admissions_rag.py
import ollama
import chromadb
import os

# Get the directory where THIS script is located (the 'tools' folder)
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(CURRENT_DIR, "chroma_db")

# Initialize ChromaDB
client = chromadb.PersistentClient(path=DB_PATH)
_collection = client.get_collection("nust_faq")

# Constants (Define these if they aren't imported)
CONFIDENCE_THRESHOLD = 0.5
SYSTEM_PROMPT = "You are a helpful NUST Admissions assistant."

def _normalize_query(raw_query: str) -> str:
    """Translate/normalize query to English for better embedding retrieval."""
    response = ollama.generate(
        model="qwen2.5:3b",
        prompt=f"""Translate the following question to clear English. 
If it's already in English, just fix any spelling or grammar and return it as-is.
Return ONLY the translated question, nothing else.

Question: {raw_query}
English:""",
        options={"temperature": 0, "num_predict": 80}
    )
    return response["response"].strip()


def query_admissions(user_question: str) -> dict:
    # Normalize for retrieval (handles Urdu, Hinglish, broken English)
    retrieval_query = _normalize_query(user_question)
    
    # Embed the normalized English version
    embed = ollama.embeddings(model="nomic-embed-text", prompt=retrieval_query)
    
    results = _collection.query(
        query_embeddings=[embed["embedding"]],
        n_results=3,
        include=["documents", "distances", "metadatas"]
    )
    
    docs = results["documents"][0]
    distances = results["distances"][0]
    metas = results["metadatas"][0]
    
    confidence = max(0, 1 - distances[0])
    low_confidence = distances[0] > CONFIDENCE_THRESHOLD
    context = "\n\n---\n\n".join(docs)
    
    # Answer in the SAME language the user asked in
    prompt = f"""{SYSTEM_PROMPT}

Context from knowledge base:
{context}

Student question: {user_question}
(Answer in the same language the student used — Urdu, English, or mixed)

Answer:"""

    response = ollama.generate(
        model="qwen2.5:3b",
        prompt=prompt,
        options={"temperature": 0.1, "num_predict": 300}
    )
    
    sources = [m.get("question", "Unknown") for m in metas]
    
    return {
        "answer": response["response"].strip(),
        "sources": sources,
        "confidence": round(confidence, 3),
        "low_confidence": low_confidence,
        "interpreted_as": retrieval_query  # useful for UI/debugging
    }