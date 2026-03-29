# tools/db_search.py
import os
import json
import google.generativeai as genai
from dotenv import load_dotenv
from vector_db_loader import get_vector_db

# --- Load environment variables and configure API ---
load_dotenv()
try:
    api_key = os.getenv("GOOGLE_API_KEY")
    if not api_key:
        raise ValueError("GOOGLE_API_KEY not found in .env file.")
    genai.configure(api_key=api_key)
except ValueError as e:
    print(f"Configuration Error: {e}")
    exit()

# === Initialize Models ===
print("🧠 DB Search: Initializing models and vector DB...")
generative_model = genai.GenerativeModel('gemini-2.0-flash')
vector_db = get_vector_db()
print("✅ Models and vector DB loaded.")


def search_database(query: str, top_k=5, language: str = 'English') -> str:
    """
    Performs RAG-based search using an in-memory FAISS vector database:
    1. Retrieves relevant context from the vector DB using similarity search.
    2. Generates a final answer using a generative model based on the context.
    """
    if not query.strip():
        return json.dumps({"error": "Empty query"}, ensure_ascii=False)

    if vector_db is None:
        return json.dumps({"error": "Vector database is not initialized."}, ensure_ascii=False)

    print(f"🔍 RAG Search for: '{query}' in {language}")
    
    # Check if this is an MSP query and enhance it for better retrieval
    query_lower = query.lower()
    msp_keywords = [
        'msp', 'minimum support price', 'minimum support', 'support price',
        'government price', 'government support', 'procurement price',
        'official price', 'govt price', 'msp rate', 'msp price'
    ]
    
    is_msp_query = any(keyword in query_lower for keyword in msp_keywords)
    
    # Enhance MSP queries for better vector search
    if is_msp_query:
        enhanced_query = f"{query} minimum support price MSP government procurement rate 2025-26"
        print(f"🏛️ Enhanced MSP query: '{enhanced_query}'")
    else:
        enhanced_query = query

    # 1. Retrieval from FAISS
    results = vector_db.similarity_search_with_score(enhanced_query, k=top_k)

    # --- DEBUG: Print retrieved documents ---
    print("\n--- 📚 Retrieved Documents for RAG ---")
    for doc, score in results:
        print(f"Score: {score}")
        print(f"Content: {doc.page_content}")
        print(f"Metadata: {doc.metadata}")
        print("---")
    print("-------------------------------------\n")

    # Clean up and format context
    context_str = ""
    for doc, score in results:
        context_str += f"--- Context from {doc.metadata.get('source', 'unknown')} (Score: {score:.4f}) ---\n"
        context_str += f"Content: {doc.page_content}\n"
        context_str += f"Details: {json.dumps(doc.metadata, indent=2, ensure_ascii=False)}\n"
        context_str += "---\n\n"

    if not context_str.strip():
        return "I couldn't find any relevant information in the database to answer your question."

    # 2. Augmented Generation
    
    # Enhanced language instruction based on detected language
    language_instruction = ""
    if language.lower() == "hinglish":
        language_instruction = """***CRITICAL LANGUAGE INSTRUCTION***: You MUST respond in HINGLISH (Hindi-English mix).
    - Use Roman script (English letters) to write Hindi words
    - Mix Hindi and English words naturally like: "aapki wheat ki fasal me rust lag gaya hai"
    - Write Hindi words in English letters like: "fasal", "kisan", "kheti", "upaj", "bimari"
    - Use English for technical terms but Hindi for common farming words
    - DO NOT write in Devanagari script. Use ONLY Roman/English letters."""
    elif language.lower() == "hindi":
        language_instruction = "***IMPORTANT***: You MUST respond in Hindi using Devanagari script."
    else:
        language_instruction = f"***IMPORTANT***: You MUST respond in {language}."
    
    # Special instruction for MSP queries
    msp_instruction = ""
    if is_msp_query:
        msp_instruction = """
    ***SPECIAL MSP INSTRUCTION***: 
    - This query is about Minimum Support Price (MSP) or government procurement prices
    - MSP prices are set by the Government of India for specific crops
    - MSP rates are uniform across India (not location-specific)
    - Always mention the marketing season (e.g., 2025-26) and currency (₹/quintal)
    - If the context contains MSP data, present it clearly with crop names and exact prices
    - MSP is different from market prices - emphasize this if relevant"""
    
    prompt = f"""
    You are KisanMitra, an expert AI assistant for Indian farmers.
    Your task is to answer the user's question based *only* on the provided context from the database.
    If the context does not contain the answer, say that you couldn't find the information.
    Do not use any external knowledge.

    {language_instruction}
    {msp_instruction}

    --- CONTEXT FROM DATABASE ---
    {context_str}
    --- END OF CONTEXT ---

    User's Question: "{query}"

    Answer:
    """
    # --- DEBUG: Print the final prompt ---
    print("\n--- 🤖 Prompt Sent to Generative Model ---")
    print(prompt)
    print("-----------------------------------------\n")

    try:
        response = generative_model.generate_content(prompt)
        return response.text
    except Exception as e:
        print(f"An error occurred during generation: {e}")
        return "I'm sorry, I encountered an error while generating the answer."
