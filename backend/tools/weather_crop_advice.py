import os
import aiohttp
import json
import logging
from dotenv import load_dotenv
from .generative_qa import get_gemini_response

# --- Configuration ---
load_dotenv()
API_KEY = os.getenv("OPENWEATHER_API_KEY")
BASE_URL = "http://api.openweathermap.org/data/2.5/weather"
FORECAST_URL = "http://api.openweathermap.org/data/2.5/forecast"
logger = logging.getLogger(__name__)


async def get_weather_crop_advice(location: str, crop_query: str = "", language: str = "English") -> str:
    """
    Fetches weather data and provides crop-specific advice based on weather conditions.
    """
    if not API_KEY:
        logger.error("OpenWeatherMap API key is missing.")
        return "Weather service is currently unavailable due to a configuration error."

    # Clean the input string
    cleaned_location = location.strip().replace("`", "").replace("\n", "")
    
    params = {
        "q": cleaned_location,
        "appid": API_KEY,
        "units": "metric",
    }

    try:
        # Get current weather
        async with aiohttp.ClientSession() as session:
            async with session.get(BASE_URL, params=params) as response:
                if response.status == 200:
                    current_weather = await response.json()
                else:
                    return f"Could not fetch weather data for {cleaned_location}"
            
            # Get 5-day forecast
            async with session.get(FORECAST_URL, params=params) as response:
                if response.status == 200:
                    forecast_data = await response.json()
                else:
                    forecast_data = None

        # Extract relevant weather information
        current_temp = current_weather.get("main", {}).get("temp", "N/A")
        humidity = current_weather.get("main", {}).get("humidity", "N/A")
        weather_desc = current_weather.get("weather", [{}])[0].get("description", "N/A")
        
        # Process forecast for temperature trends
        min_temp_next_days = []
        max_temp_next_days = []
        
        if forecast_data:
            for item in forecast_data.get("list", [])[:8]:  # Next 24 hours (3-hour intervals)
                min_temp_next_days.append(item.get("main", {}).get("temp_min", 0))
                max_temp_next_days.append(item.get("main", {}).get("temp_max", 0))
        
        min_temp_forecast = min(min_temp_next_days) if min_temp_next_days else "N/A"
        max_temp_forecast = max(max_temp_next_days) if max_temp_next_days else "N/A"
        
        # Create weather summary for the AI
        weather_summary = f"""
        Current Weather in {cleaned_location}:
        - Temperature: {current_temp}°C
        - Humidity: {humidity}%
        - Conditions: {weather_desc}
        - Forecast minimum temperature (next 24 hours): {min_temp_forecast}°C
        - Forecast maximum temperature (next 24 hours): {max_temp_forecast}°C
        """
        
        # Create a user-friendly weather display
        weather_display = f"""🌤️ **Current Weather in {cleaned_location}:**
📊 Temperature: {current_temp}°C
💧 Humidity: {humidity}%
☁️ Conditions: {weather_desc.title()}
🌡️ Next 24h: {min_temp_forecast}°C - {max_temp_forecast}°C

---

"""
        
        # Use GenerativeQA to provide crop-specific advice
        combined_query = f"""
        Weather Information: {weather_summary}
        
        Farmer's Question: {crop_query}
        
        Please provide specific agricultural advice considering the current weather conditions and forecast. 
        Focus on:
        1. How the current temperature ({current_temp}°C) and humidity ({humidity}%) will affect crops
        2. Specific risks and protective measures needed given the {weather_desc} conditions
        3. Timing recommendations for farming activities based on the forecast
        4. Any immediate actions the farmer should take considering the weather
        
        IMPORTANT: Reference the specific weather conditions (temperature, humidity, weather description) in your response.
        Make it clear how the weather impacts the farming advice you're giving.
        """
        
        advice = get_gemini_response(
            query=combined_query,
            history=None,
            language=language,
            context={"weather_data": weather_summary, "location": cleaned_location}
        )
        
        # Ensure weather information is prominently displayed in the final response
        final_response = weather_display + advice
        
        return final_response
        
    except Exception as e:
        logger.error(f"Error in weather crop advice: {e}")
        return f"Unable to fetch weather data and provide crop advice. Error: {str(e)}"
