# core/nlp_processor.py
import os
import json
import google.generativeai as genai
from dotenv import load_dotenv
from config.prompt_loader import NLP_MASTER_PROMPT

# (Keep the top part of your file the same)
load_dotenv()
try:
    api_key = os.getenv("GOOGLE_API_KEY")
    if not api_key:
        raise ValueError("GOOGLE_API_KEY not found in .env file or environment variables.")
    genai.configure(api_key=api_key)
except ValueError as e:
    print(f"Configuration Error: {e}")
    exit()
model = genai.GenerativeModel('gemini-2.0-flash')
# --- End of existing top part ---


# Replace the old function with this updated one
def get_structured_output_from_gemini(query: str, history: list = None) -> dict:
    """
    Takes a raw user query and conversation history, sends it to Gemini
    with the master prompt, and returns a structured dictionary.
    """
    if not query:
        return {"error": "Input query cannot be empty."}

    # Format the history for the prompt
    history_str = json.dumps(history, indent=2) if history else "[]"

    # Replace placeholders in the master prompt
    full_prompt = NLP_MASTER_PROMPT.replace("[USER_QUERY]", query)
    full_prompt = full_prompt.replace("[CONVERSATION_HISTORY]", history_str)

    try:
        response = model.generate_content(full_prompt)

        # --- START: ROBUST PARSING LOGIC ---
        # Clean the response text to remove markdown and other unwanted characters.
        cleaned_text = response.text.strip().replace("```json", "").replace("```", "").strip()

        # Find the first '{' and the last '}' to isolate the JSON object
        start_index = cleaned_text.find('{')
        end_index = cleaned_text.rfind('}')

        if start_index != -1 and end_index != -1:
            json_string = cleaned_text[start_index : end_index + 1]
            return json.loads(json_string)
        else:
            # If no JSON object is found, raise an error
            raise json.JSONDecodeError("No valid JSON object found in response.", cleaned_text, 0)
        # --- END: ROBUST PARSING LOGIC ---

    except json.JSONDecodeError as e:
        print(f"--- NLP PARSING ERROR: Could not decode JSON from the model's response ---")
        print(f"Original Error: {e}")
        print(f"Raw Response Text: {response.text}")
        return {"error": "Failed to parse model output", "raw_text": response.text}
    
    except Exception as e:
        print(f"An unexpected error occurred during NLP processing: {e}")
        return {"error": str(e)}
