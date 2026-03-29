#!/usr/bin/env python3
import asyncio
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

async def test_weather_response():
    """Test that weather data is prominently displayed in responses"""
    
    from tools.weather_crop_advice import get_weather_crop_advice
    
    print("=== Testing Weather Response Integration ===")
    
    # Test with a location that should have weather data
    location = "Patna, Bihar"
    query = "Will cold weather damage my wheat crop?"
    language = "English"
    
    print(f"Location: {location}")
    print(f"Query: {query}")
    print(f"Language: {language}")
    print("\n" + "="*50)
    
    try:
        result = await get_weather_crop_advice(location, query, language)
        print("RESPONSE:")
        print(result)
        
        # Check if weather information is present
        weather_indicators = [
            "Temperature:", "Humidity:", "Conditions:", 
            "°C", "%", "Weather", "Current Weather"
        ]
        
        found_indicators = [indicator for indicator in weather_indicators if indicator in result]
        
        print(f"\n\nWeather indicators found: {found_indicators}")
        print(f"Weather info included: {'YES' if len(found_indicators) >= 3 else 'NO'}")
        
    except Exception as e:
        print(f"Error during test: {e}")

if __name__ == "__main__":
    asyncio.run(test_weather_response())
