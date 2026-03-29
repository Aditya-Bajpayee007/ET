import asyncio
import uuid
import os
import sqlite3
from core.orchestrator import run_agentic_flow
from core.memory_manager import save_preference # Import the save function for setup

def initialize_and_prime_database(user_id):
    """
    Initializes a clean database and primes it with a long-term memory
    for the user, which is crucial for this test.
    """
    print("--- Initializing and priming database for critique test ---")
    DB_FILE = os.path.join("database", "user_memory.sqlite")
    if os.path.exists(DB_FILE):
        os.remove(DB_FILE)
    
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    # Create all necessary tables
    cursor.execute("CREATE TABLE IF NOT EXISTS users (user_id TEXT PRIMARY KEY, name TEXT, location TEXT);")
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS user_preferences (
            id INTEGER PRIMARY KEY, user_id TEXT, preference_key TEXT, 
            preference_value TEXT, embedding BLOB, last_updated TIMESTAMP,
            UNIQUE(user_id, preference_key));""")
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS chat_history (
            id INTEGER PRIMARY KEY, session_id TEXT, message_json TEXT, timestamp TIMESTAMP);""")
    conn.commit()
    conn.close()

    # PRIME THE MEMORY: Save a preference before the test begins
    save_preference(user_id, "primary_crop", "sugarcane")
    print(f"--- Database primed with 'primary_crop: sugarcane' for user {user_id} ---")


async def run_critique_test():
    """
    Runs a test with a vague query to trigger the self-critique and retry loop.
    """
    user_id = f"farmer_{uuid.uuid4()}"
    user_profile = {"user_id": user_id, "name": "Ramesh"}
    session_id = f"critique_test_{uuid.uuid4()}"
    
    initialize_and_prime_database(user_id)
    
    print("="*60)
    print(f"🤖 Starting Self-Critique Test for User: {user_id}")
    print("="*60)

    # This query is deliberately vague. The agent has long-term memory that
    # its primary crop is 'sugarcane', but it might not use it on the first try.
    query = "What should I do about pests?"
    
    print(f"👤 You: {query}")
    
    # Call the orchestrator, which contains the critique logic
    final_response = await run_agentic_flow(query, session_id, user_profile)
    
    print("\n" + "="*60)
    print(f"✅ FINAL, CRITIQUED RESPONSE TO USER:")
    print(f"🤖 KisanMitra: {final_response}")
    print("="*60)

if __name__ == "__main__":
    asyncio.run(run_critique_test())