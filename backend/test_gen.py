# test_generative_qa.py
import time
from tools.generative_qa import get_gemini_response

def run_generative_test():
    """
    Tests the generative QA tool with a set of sample questions.
    """
    print("🤖 Starting Generative QA Layer Test...")
    print("-" * 50)

    # A list of open-ended questions to test the generative tool
    test_questions = [
        "What are the main benefits of drip irrigation for sugarcane farming?",
        "Explain the PM-KISAN scheme in simple terms.",
        "Why is soil health important for getting a good crop yield?",
        "What are some common organic pesticides I can make at home?"
    ]

    for i, question in enumerate(test_questions):
        print(f"🧪 Test {i+1}: Sending Question -> '{question}'")

        start_time = time.time()
        
        # Call the generative function from your tool file
        answer = get_gemini_response(question)
        
        end_time = time.time()
        
        print("\n✅ Gemini's Answer:")
        print(answer)
        print(f"\n(Response generated in {end_time - start_time:.2f} seconds)")
        print("-" * 50)

if __name__ == "__main__":
    run_generative_test()