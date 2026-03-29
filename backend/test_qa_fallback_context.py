#!/usr/bin/env python3
import asyncio
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.services.chat_service import ChatService
from app.schemas.chat import ChatRequest, UserProfile

async def test_qa_fallback_with_context():
    """Test that QA fallback includes location, plot size, and weather context"""
    
    print("=== Testing QA Fallback with Enhanced Context ===")
    
    # Create a test user profile with location and plot size in preferences
    user_profile = UserProfile(
        name="Test Farmer",
        location="Patna, Bihar",
        preferences={
            "crops": ["wheat", "rice"], 
            "farming_type": "organic",
            "plot_size": "2 hectares"
        }
    )
    
    # Create a chat request for a query that should trigger QA fallback
    chat_request = ChatRequest(
        message="What can I grow near my house?",
        user_id="test_user_qa_fallback",
        session_id="test_session_qa_fallback",
        user_profile=user_profile
    )
    
    print(f"User Profile Location: {user_profile.location}")
    print(f"User Profile Plot Size: {user_profile.preferences.get('plot_size', 'Not specified')}")
    print(f"Query: {chat_request.message}")
    print("\n" + "="*70)
    
    try:
        # Initialize chat service
        chat_service = ChatService()
        
        # Test the enhanced QA method directly
        print("\n### Testing Enhanced QA Method Directly ###")
        enhanced_answer = await chat_service._enhanced_qa_with_context(
            user_id=chat_request.user_id,
            user_query=chat_request.message,
            session_id=chat_request.session_id,
            user_profile=user_profile.dict(),
            detected_language="English"
        )
        
        print("ENHANCED QA RESPONSE:")
        print(enhanced_answer)
        print("\n" + "="*70)
        
        # Check if the response includes location, weather, and plot size context
        context_checks = {
            "Location Reference": any(location in enhanced_answer.lower() for location in ["patna", "bihar", "location"]),
            "Weather Information": any(weather in enhanced_answer.lower() for weather in ["temperature", "°c", "humidity", "weather", "conditions"]),
            "Plot Size Reference": any(plot_ref in enhanced_answer.lower() for plot_ref in ["hectare", "plot", "size", "area", "2 hectare"]),
            "Crop Recommendations": any(crop in enhanced_answer.lower() for crop in ["crop", "grow", "plant", "cultivation", "suitable"])
        }
        
        print("\n### Context Analysis ###")
        for check, result in context_checks.items():
            status = "✅ INCLUDED" if result else "❌ MISSING"
            print(f"{check}: {status}")
        
        # Also test normal chat flow to see if fallback works
        print("\n### Testing Full Chat Flow ###")
        chat_response = await chat_service.handle_chat(chat_request)
        
        print("FULL CHAT RESPONSE:")
        print(chat_response["response"])
        
        # Additional test with a more specific location-based query
        print("\n" + "="*70)
        print("### Testing with Weather-Specific Query ###")
        
        weather_request = ChatRequest(
            message="Is it good weather for planting today?",
            user_id="test_user_weather",
            session_id="test_session_weather",
            user_profile=user_profile
        )
        
        weather_answer = await chat_service._enhanced_qa_with_context(
            user_id=weather_request.user_id,
            user_query=weather_request.message,
            session_id=weather_request.session_id,
            user_profile=user_profile.dict(),
            detected_language="English"
        )
        
        print("WEATHER-FOCUSED RESPONSE:")
        print(weather_answer)
        
        # Check weather integration
        weather_integration = {
            "Current Temperature": "temperature" in weather_answer.lower() or "°c" in weather_answer.lower(),
            "Weather Conditions": any(condition in weather_answer.lower() for condition in ["sunny", "cloudy", "rain", "clear", "overcast", "conditions"]),
            "Location Specific": "patna" in weather_answer.lower() or "bihar" in weather_answer.lower(),
            "Planting Advice": any(advice in weather_answer.lower() for advice in ["plant", "good", "suitable", "recommend", "today"])
        }
        
        print("\n### Weather Integration Analysis ###")
        for check, result in weather_integration.items():
            status = "✅ PRESENT" if result else "❌ ABSENT"
            print(f"{check}: {status}")
            
    except Exception as e:
        print(f"Error during test: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test_qa_fallback_with_context())
