import os
import io
import traceback
import numpy as np
import faiss
from sentence_transformers import SentenceTransformer
from groq import Groq

# -------------------------
# Config
# -------------------------
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
LEGAL_JSON_PATH = os.path.join(os.path.dirname(__file__), "..", "legal.json")
CHUNK_SIZE = 500   # characters per chunk
CHUNK_OVERLAP = 100

# -------------------------
# Embedding model (shared)
# -------------------------
print("[DOC] Loading embedding model...")
embed_model = SentenceTransformer("all-MiniLM-L6-v2")
print("[DOC] Ready.")


# -------------------------
# Text extraction
# -------------------------
def extract_text(file_path: str, content_type: str) -> str:
    text = ""
    ext = file_path.rsplit(".", 1)[-1].lower()

    if ext == "pdf" or "pdf" in content_type:
        from PyPDF2 import PdfReader
        reader = PdfReader(file_path)
        for page in reader.pages:
            text += (page.extract_text() or "") + "\n"

    elif ext == "docx" or "wordprocessingml" in content_type:
        import docx
        doc = docx.Document(file_path)
        for para in doc.paragraphs:
            text += para.text + "\n"

    elif ext == "txt" or "text/plain" in content_type:
        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
            text = f.read()

    else:
        # Try reading as plain text anyway
        try:
            with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                text = f.read()
        except Exception:
            text = ""

    return text.strip()


# -------------------------
# Chunking
# -------------------------
def chunk_text(text: str, size=CHUNK_SIZE, overlap=CHUNK_OVERLAP):
    chunks = []
    start = 0
    while start < len(text):
        end = start + size
        chunks.append(text[start:end])
        start += size - overlap
    return chunks


# -------------------------
# FAISS search over doc chunks
# -------------------------
def build_doc_index(chunks):
    vectors = embed_model.encode(chunks).astype("float32")
    index = faiss.IndexFlatL2(vectors.shape[1])
    index.add(vectors)
    return index


def retrieve_chunks(query: str, chunks, index, top_k=5):
    q_vec = embed_model.encode([query]).astype("float32")
    _, I = index.search(q_vec, min(top_k, len(chunks)))
    return [chunks[i] for i in I[0]]


# -------------------------
# LLM call
# -------------------------
def call_groq(prompt: str) -> str:
    if not GROQ_API_KEY:
        return "⚠️ GROQ_API_KEY is not set. Please add it to your .env file."
    client = Groq(api_key=GROQ_API_KEY)
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3
    )
    return response.choices[0].message.content


# -------------------------
# Main entry point
# -------------------------
def process_document(file_path: str, query: str, content_type: str) -> str:
    text = extract_text(file_path, content_type or "")
    if not text:
        return "❌ Could not extract text from the uploaded file."

    chunks = chunk_text(text)
    if not chunks:
        return "❌ Document appears to be empty."

    doc_index = build_doc_index(chunks)

    search_query = query if query.strip() else "Summarize the main points of this document"
    relevant_chunks = retrieve_chunks(search_query, chunks, doc_index, top_k=5)
    context = "\n\n---\n\n".join(relevant_chunks)

    if query.strip():
        prompt = f"""You are a legal document expert.
Based ONLY on the following document excerpts, answer the user's question clearly and concisely.

Document Excerpts:
{context}

User Question: {query}

Provide a clear, structured answer based on the document content."""
    else:
        prompt = f"""You are a legal document summarizer.
Summarize the following document excerpts clearly and concisely.

Document Excerpts:
{context}

Provide:
**1. Key Points**
(Main topics or provisions)

**2. Important Issues**
(Any obligations, rights, or risks mentioned)

**3. Simple Explanation**
(Plain language summary for a non-lawyer)"""

    return call_groq(prompt)
