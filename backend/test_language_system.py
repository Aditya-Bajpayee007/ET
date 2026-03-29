#!/usr/bin/env python3
"""
Test script to verify language-aware responses in KisanMirta
"""

import asyncio
import sys
import os

# Add the project root to the Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from core.nlp_processor import get_structured_output_from_gemini
from core.orchestrator import run_agentic_flow

async def test_language_detection():
    """Test language detection and response"""
    
    print("🧪 Testing Language Detection and Response System\n")
    
    # Test cases with different languages
    test_cases = [
        {
            "query": "पश्चिम बंगाल में उगाई जाने वाली फसलों की सूची",
            "expected_language": "Hindi",
            "description": "Hindi query about crops in West Bengal"
        },
        {
            "query": "meri wheat ki fasal me yellow rust lag gaya hai, kya solution hai?",
            "expected_language": "Hinglish", 
            "description": "Hinglish query about wheat rust"
        },
        {
            "query": "What are the best crops for Punjab region?",
            "expected_language": "English",
            "description": "English query about crops in Punjab"
        }
    ]
    
    for i, test_case in enumerate(test_cases, 1):
        print(f"🔍 Test Case {i}: {test_case['description']}")
        print(f"Query: {test_case['query']}")
        
        # Test NLP detection
        nlp_output = get_structured_output_from_gemini(test_case["query"])
        print(f"NLP Output: {nlp_output}")
        
        if isinstance(nlp_output, dict) and 'language_detected' in nlp_output:
            detected_lang = nlp_output['language_detected']
            print(f"✅ Language detected: {detected_lang}")
            
            # Test dummy user profile
            user_profile = {
                "name": "Test Farmer",
                "location": "West Bengal",
                "preferences": {
                    "crops": ["rice", "wheat"]
                }
            }
            
            # Test the full flow with language detection
            try:
                response = await run_agentic_flow(
                    user_id="test_user", 
                    original_query=test_case["query"], 
                    session_id="test_session",
                    user_profile=user_profile,
                    detected_language=detected_lang
                )
                print(f"✅ Response: {response[:200]}...")
                print(f"✅ Language appears correct: {'Yes' if any(hindi_char in response for hindi_char in ['में', 'की', 'है', 'और']) else 'Check manually'}")
            except Exception as e:
                print(f"❌ Error in agentic flow: {e}")
        else:
            print(f"❌ Language detection failed: {nlp_output}")
        
        print("-" * 80)
        print()

if __name__ == "__main__":
    asyncio.run(test_language_detection())
