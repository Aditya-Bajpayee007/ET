import os
import sys

# Add the project root `KisanMirta` to the Python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__))))

from tools.db_search import search_database

def run_test():
    """
    Tests the RAG functionality of the db_search tool using data from the database.
    """
    # --- Test Case 1: Specific query about Paddy in West Bengal ---
    query1 = "What are some good paddy varieties for West Bengal?"
    print(f"--- 🧪 Testing Query 1: '{query1}' ---")
    result1 = search_database(query=query1, top_k=3, language="English")
    print("\n✅ RAG Search Result 1:")
    print(result1)
    print("-" * 50)

    # --- Test Case 2: Specific query about Maize in Kharif season ---
    query2 = "Tell me about maize varieties for the Kharif season."
    print(f"\n--- 🧪 Testing Query 2: '{query2}' ---")
    result2 = search_database(query=query2, top_k=2, language="English")
    print("\n✅ RAG Search Result 2:")
    print(result2)
    print("-" * 50)

    # --- Test Case 3: Sugarcane varieties for Uttar Pradesh ---
    query3 = "What are the good varieties of sugarcane for Uttar Pradesh?"
    print(f"\n--- 🧪 Testing Query 3: '{query3}' ---")
    result3 = search_database(query=query3, top_k=3, language="English")
    print("\n✅ RAG Search Result 3:")
    print(result3)
    print("-" * 50)

    # --- Test Case 4: Query for a crop not in the database ---
    query4 = "What are the best apple varieties for Himachal Pradesh?"
    print(f"\n--- 🧪 Testing Query 4 (Not in DB): '{query4}' ---")
    result4 = search_database(query=query4, top_k=3, language="English")
    print("\n✅ RAG Search Result 4 (Not in DB):")
    print(result4)
    print("-" * 50)

    # --- Test Case 5: Query about fertilizer for a specific crop ---
    query5 = "What fertilizer is good for sugarcane in loamy soil?"
    print(f"\n--- 🧪 Testing Query 5 (Fertilizer): '{query5}' ---")
    result5 = search_database(query=query5, top_k=3, language="English")
    print("\n✅ RAG Search Result 5 (Fertilizer):")
    print(result5)
    print("-" * 50)


if __name__ == "__main__":
    run_test()
