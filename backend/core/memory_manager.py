import sqlite3
import json
import os
import pickle
import time
import numpy as np
from sentence_transformers import SentenceTransformer
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()
DB_FILE = os.path.join("database", "user_memory.sqlite")
embedding_model = SentenceTransformer('all-MiniLM-L6-v2')
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))
llm_model = genai.GenerativeModel('gemini-2.0-flash-latest')

EXTRACT_PREFERENCE_PROMPT = """
Analyze the user's statement and extract all key facts to save.
Condense each fact into a clear key (in snake_case) and a value.
You MUST respond ONLY with a valid JSON array of objects. Do not include any other text.
If no facts are present, you MUST return an empty list: [].

Example 1:
Statement: "Please remember that my primary crop is sugarcane and my soil type is alluvial."
Your Response:
[
  {{"key": "primary_crop", "value": "sugarcane"}},
  {{"key": "soil_type", "value": "alluvial"}}
]

Example 2:
Statement: "Okay, thank you for the help."
Your Response:
[]

---
Now, process the following statement.

Statement: "{memory_text}"
"""

def get_all_preferences(user_id: str) -> dict:
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT preference_key, preference_value FROM user_preferences WHERE user_id = ?", (user_id,))
    rows = cursor.fetchall()
    conn.close()
    return {row['preference_key']: row['preference_value'] for row in rows}

def get_relevant_preferences(user_id: str, query: str, top_k: int = 3) -> dict:
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute("SELECT preference_key, preference_value, embedding FROM user_preferences WHERE user_id = ?", (user_id,))
    rows = cursor.fetchall()
    if not rows: return {}
    query_embedding = embedding_model.encode(query)
    scored_preferences = []
    for key, value, embedding_blob in rows:
        stored_embedding = pickle.loads(embedding_blob)
        score = np.dot(query_embedding, stored_embedding) / (np.linalg.norm(query_embedding) * np.linalg.norm(stored_embedding))
        scored_preferences.append({"key": key, "value": value, "score": score})
    scored_preferences.sort(key=lambda x: x["score"], reverse=True)
    relevant_prefs = {item['key']: item['value'] for item in scored_preferences[:top_k]}
    print(f"🧠 Retrieved relevant long-term memories: {relevant_prefs}")
    return relevant_prefs

def save_preference(user_id: str, key: str, value: str):
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    text_to_embed = f"{key.replace('_', ' ')}: {value}"
    embedding = embedding_model.encode(text_to_embed)
    embedding_blob = pickle.dumps(embedding)
    cursor.execute("""
        INSERT INTO user_preferences (user_id, preference_key, preference_value, embedding)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(user_id, preference_key) DO UPDATE SET
            preference_value = excluded.preference_value, embedding = excluded.embedding;
    """, (user_id, key, value, embedding_blob))
    conn.commit()
    conn.close()
    print(f"✅ Memory saved for user {user_id}: {{'{key}': '{value}'}}")

def extract_and_save_memory(user_id: str, memory_text: str) -> str:
    if not user_id: return "Error: Cannot save memory without a user_id."
    prompt = EXTRACT_PREFERENCE_PROMPT.format(memory_text=memory_text)
    
    for i in range(3): # Retry loop
        try:
            response = llm_model.generate_content(prompt)
            cleaned_text = response.text.strip().replace("`", "")
            if not cleaned_text.startswith("["): cleaned_text = f"[{cleaned_text}"
            if not cleaned_text.endswith("]"): cleaned_text = f"{cleaned_text}]"
            
            extracted_data_list = json.loads(cleaned_text)
            if not extracted_data_list: return "I didn't find any specific facts to save."
            
            saved_items = []
            for item in extracted_data_list:
                key, value = item.get("key"), item.get("value")
                if key and value:
                    save_preference(user_id, key, value)
                    saved_items.append(f"{key.replace('_', ' ')} = {value}")
            return f"Got it. I've saved these preferences: {'; '.join(saved_items)}."
        
        except (json.JSONDecodeError, Exception) as e:
            print(f"Attempt {i+1} failed to extract memory: {e}. Retrying...")
            time.sleep(1)
    
    return "I had trouble saving that preference. Please try again."