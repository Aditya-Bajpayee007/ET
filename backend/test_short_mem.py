# test_short_mem.py
import asyncio
import uuid
import os
import sqlite3
from core.orchestrator import run_agentic_flow

def initialize_clean_database():
    """Wipes and re-creates the database for a clean test run."""
    DB_FILE = os.path.join("database", "user_memory.sqlite")
    if os.path.exists(DB_FILE):
        os.remove(DB_FILE)
    
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    # Only the table for chat history is needed for this test
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS chat_history (
            id INTEGER PRIMARY KEY, session_id TEXT, message_json TEXT, timestamp TIMESTAMP
        );""")
    conn.commit()
    conn.close()
    print("--- Database initialized successfully with only chat_history table ---")

async def run_test():
    """
    Simulates a multi-turn conversation to test persistent short-term memory.
    """
    initialize_clean_database()
    session_id = f"chat_{uuid.uuid4()}"
    print(f"--- Starting Test for Session: {session_id} ---")

    # --- Turn 1: Set the context ---
    query1 = "What are the common pests for sugarcane in Maharashtra?"
    print(f"\n👤 You: {query1}")
    response1 = await run_agentic_flow(query1, session_id)
    print(f"\n🤖 KisanMitra: {response1}")

    # --- Turn 2: Ask a follow-up question ---
    print("\n--- Turn 2: Testing Follow-up ---")
    query2 = "What is the best organic solution for them?"
    print(f"\n👤 You: {query2}")
    response2 = await run_agentic_flow(query2, session_id)
    print(f"\n🤖 KisanMitra: {response2}")

if __name__ == "__main__":
    asyncio.run(run_test())