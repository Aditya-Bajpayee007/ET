import os
import aiohttp
import json
import logging
from dotenv import load_dotenv

# --- Configuration ---
# This line ensures the .env file is loaded, making the key available
load_dotenv()
API_KEY = os.getenv("OPENWEATHER_API_KEY")
BASE_URL = "http://api.openweathermap.org/data/2.5/weather"
logger = logging.getLogger(__name__)


async def get_weather(location: str) -> str:
    """
    Fetches weather data from the OpenWeatherMap API and returns it as a
    JSON string for the agent to process.
    """
    if not API_KEY:
        logger.error("OpenWeatherMap API key is missing or not loaded from .env file.")
        return json.dumps({"error": "Weather service is currently unavailable due to a configuration error."})

    # Clean the input string to remove whitespace, newlines, and markdown characters.
    cleaned_location = location.strip().replace("`", "").replace("\n", "")
    
    params = {
        "q": cleaned_location,
        "appid": API_KEY,
        "units": "metric",
    }

    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(BASE_URL, params=params) as response:
                if response.status == 200:
                    data = await response.json()
                    # Return the full, raw data as a JSON string for the agent to use
                    return json.dumps(data)
                elif response.status == 404:
                    logger.warning(f"City not found by API: '{cleaned_location}'")
                    return json.dumps({"error": f"Could not find weather data for '{cleaned_location}'."})
                else:
                    # Log the status code for better debugging
                    logger.error(f"OpenWeatherMap API returned a non-200 status: {response.status}")
                    return json.dumps({"error": f"Weather API returned status {response.status}."})
                    
    except aiohttp.ClientConnectorError as e:
        # This is a specific error for connection problems, making logging clearer
        logger.error(f"Network connection error calling OpenWeatherMap API: {e}")
        return json.dumps({"error": "Unable to connect to the weather service. Please check your network connection and firewall settings."})
    except Exception as e:
        # Catch any other unexpected errors
        logger.error(f"An unexpected error occurred in the weather tool: {e}")
        return json.dumps({"error": "An unexpected error occurred while fetching the weather."})