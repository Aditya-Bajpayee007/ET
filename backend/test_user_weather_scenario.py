#!/usr/bin/env python3
"""
Test to simulate the user's scenario where weather API wasn't being called properly
and weather info wasn't showing in final answer
"""

import asyncio
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from tools.langchain_tools import ToolBelt

async def test_user_scenario():
    """Test the exact scenario the user reported"""
    
    print("=== Testing User Scenario: Weather API Integration ===")
    print("Simulating: 'Will next week's temperature drop kill my yield? Considering I'm in Patna, Bihar.'")
    
    # User profile with Patna, Bihar location
    user_profile = {
        "name": "Test Farmer",
        "location": "Patna, Bihar",
        "preferences": {}
    }
    
    # Create ToolBelt with user profile
    tool_belt = ToolBelt(
        user_id="test_farmer", 
        detected_language="English", 
        user_profile=user_profile
    )
    
    # Get tools
    tools = tool_belt.get_tools()
    
    # Find Weather_Crop_Advice tool
    weather_tool = None
    for tool in tools:
        if tool.name == "Weather_Crop_Advice":
            weather_tool = tool
            break
    
    if not weather_tool:
        print("❌ ERROR: Weather_Crop_Advice tool not found!")
        return
    
    print(f"✅ Found Weather_Crop_Advice tool: {weather_tool.description[:100]}...")
    
    # Test the exact query from user's log
    query = "Will next week's temperature drop kill my yield? Considering I'm in Patna, Bihar."
    
    print(f"\nTesting query: {query}")
    print(f"Expected location extraction: Patna, Bihar")
    print("\n" + "="*60)
    
    try:
        # Call the weather tool
        result = weather_tool.func(query)
        
        print("WEATHER TOOL RESPONSE:")
        print("-" * 40)
        print(result)
        print("-" * 40)
        
        # Check if weather information is present
        weather_checks = {
            "Has temperature info": any(indicator in result for indicator in ["Temperature:", "°C"]),
            "Has humidity info": any(indicator in result for indicator in ["Humidity:", "%"]),
            "Has weather conditions": any(indicator in result for indicator in ["Conditions:", "Weather"]),
            "Has location": "Patna" in result,
            "Has weather emojis": any(emoji in result for emoji in ["🌤️", "📊", "💧", "☁️", "🌡️"]),
        }
        
        print("\nWEATHER INFO VERIFICATION:")
        for check, passed in weather_checks.items():
            status = "✅ PASS" if passed else "❌ FAIL"
            print(f"{status} {check}")
        
        total_passed = sum(weather_checks.values())
        print(f"\nSummary: {total_passed}/{len(weather_checks)} checks passed")
        
        if total_passed >= 4:
            print("🎉 SUCCESS: Weather information is properly included in response!")
        else:
            print("⚠️  WARNING: Weather information may be missing from response")
            
    except Exception as e:
        print(f"❌ ERROR during test: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test_user_scenario())
