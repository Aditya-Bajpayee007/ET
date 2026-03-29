#!/usr/bin/env python3
"""
Test script to verify MSP vs market price routing functionality
"""

import asyncio
import sys
import os

# Add the project root to the Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from tools.langchain_tools import ToolBelt
from tools.commodity_api import fetch_commodity_prices
from tools.db_search import search_database


async def test_msp_routing():
    """Test the MSP vs market price routing logic"""
    
    print("🧪 Testing MSP vs Market Price Routing\n")
    
    # Initialize ToolBelt
    tool_belt = ToolBelt(user_id="test_user", detected_language="English")
    
    # Test queries
    test_queries = [
        # MSP queries - should route to database
        ("What is MSP of wheat?", "MSP"),
        ("minimum support price for rice", "MSP"), 
        ("government price of bajra", "MSP"),
        ("MSP rates for 2025", "MSP"),
        ("procurement price of cotton", "MSP"),
        ("tell me msp of arhar", "MSP"),
        
        # Market price queries - should route to commodity API
        ("what about price of wheat in punjab", "Market"),
        ("how much is rice costing in kerala", "Market"),
        ("tell me onion rates in mumbai", "Market"),
        ("delhi wheat price", "Market"),
        ("current market rate of tomato", "Market"),
        ("price of potato in maharashtra", "Market")
    ]
    
    print("=" * 80)
    print("🔍 TESTING QUERY ROUTING")
    print("=" * 80)
    
    for query, expected_route in test_queries:
        print(f"\n🔧 Query: '{query}'")
        print(f"📍 Expected Route: {expected_route}")
        
        # Check routing logic
        query_lower = query.lower()
        msp_keywords = [
            'msp', 'minimum support price', 'minimum support', 'support price',
            'government price', 'government support', 'procurement price',
            'official price', 'govt price', 'msp rate', 'msp price'
        ]
        
        is_msp_query = any(keyword in query_lower for keyword in msp_keywords)
        actual_route = "MSP" if is_msp_query else "Market"
        
        print(f"🎯 Actual Route: {actual_route}")
        print(f"✅ Correct: {actual_route == expected_route}")
        
        if actual_route != expected_route:
            print(f"❌ ROUTING ERROR: Expected {expected_route}, got {actual_route}")


async def test_direct_tools():
    """Test direct tool calls to verify functionality"""
    
    print("\n" + "=" * 80)
    print("🔍 TESTING DIRECT TOOL CALLS")
    print("=" * 80)
    
    # Test MSP database search
    print("\n🏛️ Testing MSP Database Search:")
    msp_result = search_database("What is MSP of wheat for 2025?", language="English")
    print(f"Result preview: {msp_result[:200]}...")
    
    # Test market price API
    print("\n📈 Testing Market Price API:")
    try:
        market_result = await fetch_commodity_prices("Punjab:Wheat")
        print(f"Result preview: {market_result[:200]}...")
    except Exception as e:
        print(f"Market API error: {e}")


if __name__ == "__main__":
    asyncio.run(test_msp_routing())
    asyncio.run(test_direct_tools())
