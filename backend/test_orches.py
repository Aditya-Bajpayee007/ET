# test_orches.py
import json
import time
import asyncio # CHANGED: Import asyncio
from core.nlp_processor import get_structured_output_from_gemini
from core.orchestrator import route_query
from core.history_manager import load_history, append_to_history, clear_short_term_history, get_history_filepath

async def run_full_flow_test():
    """
    Runs a complete end-to-end test, showing the output from both the
    NLP layer and the final output from the Orchestrator layer.
    """
    print("🤖 Starting Full Flow Test (NLP -> Orchestrator -> Tool)...")
    print("=" * 60)

    test_queries = [
        "What is the weather forecast for Nagpur today?",
        "meri kapas ki fasal me whitefly lagi hai, iska solution do",
        "what are the benefits of organic farming?",
        "fasal kharab hai"
    ]

    for i, query in enumerate(test_queries):
        print(f"🚀 EXECUTING TEST {i+1} 🚀")
        print(f"User Query: '{query}'")
        print("-" * 40)

        # Step 1: NLP Layer (this part remains synchronous)
        print("1. Calling NLP Layer...")
        nlp_output = get_structured_output_from_gemini(query)
        print("✅ NLP Layer Output:")
        print(json.dumps(nlp_output, indent=2, ensure_ascii=False))
        print("-" * 40)

        # Step 2: Orchestrator Layer
        print("2. Calling Orchestrator Layer...")
        start_time = time.time()
        
        # CHANGED: We now `await` the result from the async orchestrator
        final_tool_output = await route_query(nlp_output, query)
        
        end_time = time.time()
        
        print("\n✅ Final Tool Output (from the chosen tool):")
        try:
            parsed_json = json.loads(final_tool_output)
            print(json.dumps(parsed_json, indent=2, ensure_ascii=False))
        except (json.JSONDecodeError, TypeError):
            print(final_tool_output)

        print(f"\n(Full flow completed in {end_time - start_time:.2f} seconds)")
        print("=" * 60)
        
# CHANGED: The way we run the main async function
if __name__ == "__main__":
    asyncio.run(run_full_flow_test())
