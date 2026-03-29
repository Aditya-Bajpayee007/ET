#!/usr/bin/env python3
import asyncio
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from tools.langchain_tools import ToolBelt
from app.schemas.chat import UserProfile

async def test_weather_location_extraction():
    """Test weather location extraction functionality"""
    
    # Test case 1: User profile with location
    print("=== Test 1: User Profile Location ===")
    user_profile = {
        "name": "Test Farmer",
        "location": "Patna, Bihar",
        "preferences": {}
    }
    
    tool_belt = ToolBelt(
        user_id="test_user", 
        detected_language="English", 
        user_profile=user_profile
    )
    
    # Get the weather crop advice tool
    tools = tool_belt.get_tools()
    weather_tool = None
    for tool in tools:
        if tool.name == "Weather_Crop_Advice":
            weather_tool = tool
            break
    
    if weather_tool:
        print(f"Testing weather tool with user profile location: {user_profile['location']}")
        query = "Will next week's temperature drop kill my yield?"
        try:
            result = weather_tool.func(query)
            print(f"Result: {result[:200]}..." if len(result) > 200 else f"Result: {result}")
        except Exception as e:
            print(f"Error: {e}")
    
    print("\n" + "="*50 + "\n")
    
    # Test case 2: Location extraction from query
    print("=== Test 2: Query Location Extraction ===")
    user_profile_no_location = {
        "name": "Test Farmer",
        "location": "",
        "preferences": {}
    }
    
    tool_belt2 = ToolBelt(
        user_id="test_user2", 
        detected_language="English", 
        user_profile=user_profile_no_location
    )
    
    tools2 = tool_belt2.get_tools()
    weather_tool2 = None
    for tool in tools2:
        if tool.name == "Weather_Crop_Advice":
            weather_tool2 = tool
            break
    
    if weather_tool2:
        print("Testing location extraction from query")
        query_with_location = "What's the weather like in Mumbai, Maharashtra for my crops?"
        try:
            result = weather_tool2.func(query_with_location)
            print(f"Result: {result[:200]}..." if len(result) > 200 else f"Result: {result}")
        except Exception as e:
            print(f"Error: {e}")

if __name__ == "__main__":
    asyncio.run(test_weather_location_extraction())
