# test_language_detection.py
import asyncio
import os
import sys
from dotenv import load_dotenv

# Add the project root to the Python path
sys.path.append(os.path.dirname(__file__))

from core.nlp_processor import get_structured_output_from_gemini
from app.services.chat_service import ChatService
from app.schemas.chat import ChatRequest, UserProfile

load_dotenv()

async def test_language_detection():
    """Test language detection and response in multiple languages"""
    
    # Test queries in different languages
    test_cases = [
        {
            "query": "मेरे गेहूं की फसल में पीला रस्ट लग गया है, क्या करूं?",
            "expected_language": "Hindi",
            "description": "Hindi query about wheat rust"
        },
        {
            "query": "meri tomato ki fasal me kira lag gaya hai, solution batao",
            "expected_language": "Hinglish", 
            "description": "Hinglish query about tomato pest"
        },
        {
            "query": "What is the best fertilizer for cotton crop?",
            "expected_language": "English",
            "description": "English query about cotton fertilizer"
        },
        {
            "query": "आज मुंबई में मौसम कैसा रहेगा?",
            "expected_language": "Hindi",
            "description": "Hindi weather query"
        }
    ]
    
    print("🧪 Testing Language Detection and Response System\n")
    
    for i, test_case in enumerate(test_cases, 1):
        print(f"=== Test Case {i}: {test_case['description']} ===")
        print(f"Query: {test_case['query']}")
        
        # Test NLP layer language detection
        nlp_output = get_structured_output_from_gemini(test_case['query'], [])
        
        print(f"NLP Output: {nlp_output}")
        
        if isinstance(nlp_output, dict) and 'language_detected' in nlp_output:
            detected_lang = nlp_output['language_detected']
            print(f"Detected Language: {detected_lang}")
            print(f"Expected Language: {test_case['expected_language']}")
            print(f"Match: {'✅' if detected_lang == test_case['expected_language'] else '❌'}")
        else:
            print("❌ Language detection failed")
        
        print("-" * 50)
    
    print("\n🔧 Testing Full Chat Pipeline...")
    
    # Test full chat pipeline
    chat_service = ChatService()
    
    # Create a sample request
    user_profile = UserProfile(
        name="Test User",
        location="Delhi",
        preferences={}
    )
    
    hindi_request = ChatRequest(
        message="मेरे गेहूं की फसल में पीला रस्ट लग गया है, क्या करूं?",
        user_id="test_user_hindi",
        session_id="test_session_hindi",
        user_profile=user_profile
    )
    
    try:
        print(f"Testing Hindi Query: {hindi_request.message}")
        response = await chat_service.handle_chat(hindi_request)
        print(f"Response: {response['response'][:200]}...")
        
        # Check if response appears to be in Hindi/Hinglish
        hindi_words = ['है', 'करें', 'हैं', 'का', 'के', 'में', 'से', 'को']
        response_text = response['response'].lower()
        hindi_found = any(word in response_text for word in hindi_words)
        
        print(f"Contains Hindi words: {'✅' if hindi_found else '❌'}")
        
    except Exception as e:
        print(f"❌ Chat pipeline test failed: {e}")

if __name__ == "__main__":
    asyncio.run(test_language_detection())
