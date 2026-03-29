# test_final_agent.py
import asyncio
import uuid
import sqlite3
import os
from core.orchestrator import run_agentic_flow
from core.memory_manager import get_all_preferences

def initialize_clean_database():
    DB_FILE = os.path.join("database", "user_memory.sqlite")
    if os.path.exists(DB_FILE): os.remove(DB_FILE)
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute("CREATE TABLE IF NOT EXISTS users (user_id TEXT PRIMARY KEY, name TEXT, location TEXT);")
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS user_preferences (
            id INTEGER PRIMARY KEY, user_id TEXT, preference_key TEXT,
            preference_value TEXT, embedding BLOB, last_updated TIMESTAMP,
            UNIQUE(user_id, preference_key));""")
    cursor.execute("CREATE TABLE IF NOT EXISTS chat_history (id INTEGER PRIMARY KEY, session_id TEXT, message_json TEXT, timestamp TIMESTAMP);")
    conn.commit()
    conn.close()
    print("--- Database initialized successfully with all tables ---")

async def run_test():
    initialize_clean_database()
    user_id = f"farmer_{uuid.uuid4()}"
    user_profile = {"user_id": user_id, "name": "Priya"}
    session_id = f"chat_{uuid.uuid4()}"
    print(f"--- Starting Test for User: {user_id} ---")

    # Turn 1: Save a memory
    query1 = "Please remember my farm is located in Delhi."
    print(f"\n👤 You: {query1}")
    response1 = await run_agentic_flow(query1, session_id, user_profile)
    print(f"\n🤖 KisanMitra: {response1}")

    # --- Verification Step ---
    print("\n--- Verifying Saved Memory in DB ---")
    saved_prefs = get_all_preferences(user_id)
    print(f"Data in DB: {saved_prefs}")
    
    # --- THIS IS THE FIX ---
    # We are now checking for 'farm_location', which matches what the AI is saving.
    assert "farm_location" in saved_prefs and saved_prefs["farm_location"] == "Delhi"
    print("✅ Memory verification successful!")

    # Turn 2: Use the memory
    user_profile["location"] = "Delhi"
    query2 = "What crops can i grow here?"
    print(f"\n👤 You: {query2}")
    response2 = await run_agentic_flow(query2, session_id, user_profile)
    print(f"\n🤖 KisanMitra: {response2}")
    assert "Delhi" in response2

    # --- Test the Self-Critique Loop ---
    print("\n--- Testing Self-Critique Layer ---")
    # This query is a bit vague. The first answer might be generic.
    query = "What should I do about pests?"
    print(f"\n👤 You: {query}")
    response = await run_agentic_flow(query, session_id, user_profile)
    print(f"\n🤖 KisanMitra (Final Answer): {response}")


if __name__ == "__main__":
    asyncio.run(run_test())