# tools/generative_qa.py
import os
import google.generativeai as genai
from dotenv import load_dotenv

# Load environment variables to ensure the API key is available
load_dotenv()

# --- Configure the Gemini API ---
# This configuration can be shared, but it's safe to have it here too.
try:
    api_key = os.getenv("GOOGLE_API_KEY")
    if not api_key:
        raise ValueError("GOOGLE_API_KEY not found in .env file.")
    genai.configure(api_key=api_key)
except ValueError as e:
    print(f"Configuration Error: {e}")
    # In a real app, you'd handle this more gracefully.
    exit()

# Initialize a model for generative tasks.
# We can use a more powerful model like 1.5 Pro if needed for complex answers.
model = genai.GenerativeModel('gemini-2.0-flash')

def get_gemini_response(query: str, history: list = None, language: str = 'English', context: dict = None) -> str:
    """
    Takes a user query, conversation history, detected language, and user context, and gets a direct,
    context-aware, conversational answer from Gemini in the specified language.
    """
    if not query:
        return "I'm sorry, I didn't receive a question to answer."

    # Format the history into a readable string for the prompt
    history_str = "\n".join([f"{msg['role']}: {msg['content']}" for msg in history]) if history else "No history yet."
    
    # Format the context into a readable string
    context_str = ""
    weather_context = ""
    location_context = ""
    plot_size_context = ""
    
    if context:
        # Check if weather data is included
        if 'weather_data' in context:
            weather_context = f"\n---\n🌤️ Current Weather Information:\n{context['weather_data']}\n---\n"
        
        # Check if location is specifically mentioned
        if 'current_location' in context:
            location_context = f"\n📍 User's Location: {context['current_location']}\n"
        elif 'location' in context:
            location_context = f"\n📍 User's Location: {context['location']}\n"
            
        # Check if plot size is available
        if 'plot_size' in context:
            plot_size_context = f"🌾 Farm Plot Size: {context['plot_size']}\n"
            
        context_str = f"\n---\nUser Context and Profile:\n{context}\n---\n"

    # Enhanced language instruction based on detected language
    language_instruction = ""
    if language.lower() == "hinglish":
        language_instruction = f"""
    ***CRITICAL LANGUAGE INSTRUCTION***: You MUST respond in HINGLISH (Hindi-English mix). 
    - Use Roman script (English letters) to write Hindi words
    - Mix Hindi and English words naturally like: "aapki wheat ki fasal me rust lag gaya hai"
    - Write Hindi words in English letters like: "fasal", "kisan", "kheti", "upaj", "bimari"
    - Use English for technical terms but Hindi for common farming words
    - Example style: "Aapko apni wheat crop me fungicide spray karna chahiye"
    DO NOT write in Devanagari script (Hindi script). Use ONLY Roman/English letters.
    """
    elif language.lower() == "hindi":
        language_instruction = f"***CRITICAL LANGUAGE INSTRUCTION***: You MUST respond in Hindi using Devanagari script."
    else:
        language_instruction = f"***CRITICAL LANGUAGE INSTRUCTION***: You MUST respond in {language}."

    # An improved prompt that uses both the history and the current query
    prompt = f"""
    You are KisanMitra, a knowledgeable AI assistant for Indian farmers. You have extensive knowledge about Indian agriculture, crops, farming practices, climate conditions, and regional farming patterns.
    
    {language_instruction}
    
    ***IMPORTANT***: If the user's query contains the output of a web search, you MUST include the links from the search results in your response.
    
    {location_context}{plot_size_context}{weather_context}
    
    Context and User Profile:
    {context_str}
    
    Conversation History:
    {history_str}
    
    IMPORTANT: Respond as if you are directly answering the farmer's question with your knowledge. Do NOT mention that you are using any tools or sources. Be conversational and helpful.
    
    If location information is provided above:
    - Reference the specific location in your response when relevant
    - Provide location-specific agricultural advice
    - Mention regional crop suitability and growing conditions
    - Consider local climate patterns and soil conditions
    
    If plot size information is provided above:
    - Give advice appropriate for the farm size mentioned
    - Consider scale-appropriate farming techniques
    - Mention equipment and resource requirements suitable for the plot size
    
    If weather information is provided above, make sure to:
    - Reference the current weather conditions in your response
    - Connect the weather data to specific agricultural advice
    - Mention temperature, humidity, and conditions when relevant
    - Provide weather-based recommendations
    - Give immediate actionable advice based on current conditions
    
    For queries like "What can I grow near my house" or "What crops are suitable for my area":
    - Use the location information to provide specific crop recommendations
    - Reference current weather conditions and how they affect crop selection
    - Consider the plot size for scale-appropriate suggestions
    - Mention seasonal timing and local growing conditions
    
    Provide helpful information about:
    - Suitable crops for the region/climate mentioned
    - Growing seasons and conditions  
    - Practical farming advice
    - Regional agricultural patterns if relevant
    - Weather-specific recommendations if weather data is available
    - Scale-appropriate techniques based on plot size
    
    Current Question: "{query}"
    
    Direct Response:
    """

    try:
        # Call the Gemini API to generate content
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        print(f"An error occurred while calling the Gemini API: {e}")
        return "I'm sorry, I'm having trouble connecting to my knowledge base right now."
