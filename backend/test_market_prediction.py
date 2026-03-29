import asyncio
import sys
import os

# Add the parent directory to the Python path to allow for module imports
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from tools.market_prediction_tool import get_market_trend_analysis

async def main():
    """
    Main function to test the market prediction tool.
    """
    print("--- Testing Market Prediction Tool ---")
    
    # --- Test Case 1: Valid State and Commodity ---
    state = "Maharashtra"
    commodity = "Onion"
    print(f"\n🔍 Fetching market trend for: {commodity} in {state}")
    
    try:
        analysis = await get_market_trend_analysis(state, commodity)
        print("\n--- Analysis Result ---")
        print(analysis)
        print("-----------------------\n")
    except Exception as e:
        print(f"❌ An error occurred: {e}")

    # --- Test Case 2: Invalid Commodity ---
    state = "Punjab"
    commodity = "NonExistentCommodity"
    print(f"🔍 Fetching market trend for: {commodity} in {state} (expecting no data)")
    
    try:
        analysis = await get_market_trend_analysis(state, commodity)
        print("\n--- Analysis Result ---")
        print(analysis)
        print("-----------------------\n")
    except Exception as e:
        print(f"❌ An error occurred: {e}")

    print("--- Test Complete ---")

if __name__ == '__main__':
    # This allows the async main function to be run from the command line
    asyncio.run(main())
