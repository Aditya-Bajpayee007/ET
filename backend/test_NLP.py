# test_nlp.py
import json
from core.nlp_processor import get_structured_output_from_gemini

def run_test():
    """
    Runs a series of tests against the NLP processor to verify its output.
    """
    print("🤖 Starting NLP Layer Test...")
    print("-" * 40)

    test_queries = [
        # --- Language & Intent Variety ---
        "नासिक मंडी में आज कांदा का भाव क्या है?", # Hindi, Market Price
        "How to apply for PM Fasal Bima Yojana?", # English, Government Scheme
        "my sugarcane crop is turning yellow", # English, Diagnose Problem
        "meri kapas ki fasal me whitefly lagi hai, iska solution do", # Hinglish, Request Solution
        "kal ka mausam", # Hinglish, Weather
        "namaste", # Hindi, Greeting

        # --- Ambiguous/Vague Query ---
        "loan",
        "fasal kharab hai"
    ]

    for i, query in enumerate(test_queries):
        print(f"🧪 Test {i+1}: Processing Query -> '{query}'")

        # Call the NLP function
        structured_data = get_structured_output_from_gemini(query)

        # Pretty-print the JSON output
        print("✅ Parsed Output:")
        print(json.dumps(structured_data, indent=2, ensure_ascii=False))
        print("-" * 40)

if __name__ == "__main__":
    run_test()