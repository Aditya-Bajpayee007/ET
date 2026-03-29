# tools/langchain_tools.py
import asyncio
from langchain.tools import Tool
from pydantic.v1 import BaseModel, Field
from .weather_api import get_weather
from .db_search import search_database
from .web_search import web_search
from .commodity_api import fetch_commodity_prices
from .market_prediction_tool import get_market_trend_analysis
from core.memory_manager import extract_and_save_memory
from .generative_qa import get_gemini_response

class SaveMemoryInput(BaseModel):
    memory_text: str = Field(description="The complete sentence or facts the user wants to save.")

class ToolBelt:
    def __init__(self, user_id: str, detected_language: str = 'English', user_profile: dict = None):
        if not user_id: raise ValueError("ToolBelt requires a user_id.")
        self.user_id = user_id
        self.detected_language = detected_language
        self.user_profile = user_profile or {}
        self.failed_db_searches = set()
        self.db_search_attempts = {}
        self.web_search_attempts = {}

    def _protected_web_search(self, query: str):
        """
        Performs a web search and falls back to generative QA if no results are found.
        Prevents repeated searches for the same query.
        """
        normalized_query = query.lower().strip()
        if self.web_search_attempts.get(normalized_query, 0) > 0:
            return "This web search has already been attempted. Please use Generative_QA for a detailed answer."

        self.web_search_attempts[normalized_query] = self.web_search_attempts.get(normalized_query, 0) + 1

        try:
            search_results = web_search(query)
            if not search_results or "error" in search_results or not search_results.get("results"):
                return self._generative_qa_wrapper(f"No valid answer from web search for '{query}'. Please provide a detailed answer.")
            return search_results
        except Exception as e:
            return self._generative_qa_wrapper(f"An error occurred during web search for '{query}': {e}. Please provide a detailed answer.")

    def _generative_qa_wrapper(self, query: str):
        try:
            # Create enhanced context with user profile information
            enhanced_context = dict(self.user_profile) if self.user_profile else {}
            
            # Add current location if available
            if self.user_profile and self.user_profile.get('location'):
                enhanced_context['current_location'] = self.user_profile['location']
            
            # Add plot size if available
            if self.user_profile and self.user_profile.get('plot_size'):
                enhanced_context['plot_size'] = self.user_profile['plot_size']
            elif self.user_profile and self.user_profile.get('preferences', {}).get('plot_size'):
                enhanced_context['plot_size'] = self.user_profile['preferences']['plot_size']
            
            return get_gemini_response(query, history=None, language=self.detected_language, context=enhanced_context)
        except Exception as e:
            return f"Generative QA failed: {str(e)}"

    def _save_memory_with_context(self, memory_text: str):
        return extract_and_save_memory(user_id=self.user_id, memory_text=memory_text)
    
    def _protected_db_search(self, query: str):
        """Protected DB search that prevents repeated failures"""
        # Normalize the query for comparison
        normalized_query = query.lower().strip()
        
        # Check if this exact query has already failed
        if normalized_query in self.failed_db_searches:
            return "This database search has already been attempted and failed. Please try a different approach or use generative AI for this query."
        
        # Track attempts
        if normalized_query not in self.db_search_attempts:
            self.db_search_attempts[normalized_query] = 0
        
        self.db_search_attempts[normalized_query] += 1
        
        # Limit attempts per query to 2
        if self.db_search_attempts[normalized_query] > 1:
            self.failed_db_searches.add(normalized_query)
            return "Maximum database search attempts reached for this query. Please try a different approach or use generative AI."
        
        try:
            result = search_database(query, language=self.detected_language)
            # If result indicates failure, mark as failed
            if not result or "no relevant information" in result.lower() or "could not find" in result.lower():
                self.failed_db_searches.add(normalized_query)
                return f"Database search completed but no relevant information found. Attempts: {self.db_search_attempts[normalized_query]}/2"
            return result
        except Exception as e:
            # Mark as failed on exception
            self.failed_db_searches.add(normalized_query)
            return f"Database search failed with error: {str(e)}"

    def get_tools(self) -> list:
        # Import the weather crop advice tool
        from .weather_crop_advice import get_weather_crop_advice
        import asyncio
        import re
        
        def extract_location_from_query(query: str, user_profile: dict = None):
            """Extract location from query or use user profile location"""
            # First, try to extract from user profile
            if user_profile and user_profile.get('location'):
                return user_profile['location']
            
            # Try to extract location patterns from the query
            # Look for patterns like "in [Location]" or "from [Location]"
            location_patterns = [
                r'\bin\s+([A-Za-z\s,]+?)(?:\s|,|$)',
                r'\bfrom\s+([A-Za-z\s,]+?)(?:\s|,|$)',
                r'([A-Za-z\s,]+?),?\s+(?:state|State)',
                r'([A-Za-z\s,]+?)\s+(?:bihar|Bihar|punjab|Punjab|uttar pradesh|Uttar Pradesh|maharashtra|Maharashtra|gujarat|Gujarat|rajasthan|Rajasthan|west bengal|West Bengal|tamil nadu|Tamil Nadu|karnataka|Karnataka|kerala|Kerala|andhra pradesh|Andhra Pradesh|telangana|Telangana|odisha|Odisha|assam|Assam|jharkhand|Jharkhand|chhattisgarh|Chhattisgarh|uttarakhand|Uttarakhand|himachal pradesh|Himachal Pradesh|haryana|Haryana|delhi|Delhi|goa|Goa|sikkim|Sikkim|manipur|Manipur|mizoram|Mizoram|nagaland|Nagaland|arunachal pradesh|Arunachal Pradesh|tripura|Tripura|meghalaya|Meghalaya)'
            ]
            
            for pattern in location_patterns:
                match = re.search(pattern, query, re.IGNORECASE)
                if match:
                    location = match.group(1).strip()
                    if location and len(location) > 1:  # Basic validation
                        return location
            
            return "jaunpur"  # fallback if nothing found
        
        # Create weather crop advice wrapper
        def weather_crop_advice_wrapper(query: str):
            try:
                # Extract location from query or use user profile
                location = extract_location_from_query(query, self.user_profile)
                return asyncio.run(get_weather_crop_advice(location, query, self.detected_language))
            except Exception as e:
                return f"Weather crop advice failed: {str(e)}"
        
        weather_tool = Tool(name="Weather_API", coroutine=get_weather, func=lambda loc: asyncio.run(get_weather(loc)), description="Use to get the real-time weather forecast for a city. Input must be the city name.")
        
        weather_crop_tool = Tool(
            name="Weather_Crop_Advice", 
            func=weather_crop_advice_wrapper, 
            description="Use this tool for ANY weather-related farming questions. This tool fetches REAL-TIME weather data (temperature, humidity, conditions, forecast) and provides specific crop advice. Use when farmers ask about weather impact on crops, temperature concerns, weather forecasting, or climate-related farming decisions. This tool will include actual weather data in the response."
        )
        
        def price_query_router(query: str):
            """Route price queries to appropriate tool based on MSP vs market price"""
            query_lower = query.lower()
            
            # Check if query is asking for MSP (Minimum Support Price)
            msp_keywords = [
                'msp', 'minimum support price', 'minimum support', 'support price',
                'government price', 'government support', 'procurement price',
                'official price', 'govt price', 'msp rate', 'msp price'
            ]
            
            is_msp_query = any(keyword in query_lower for keyword in msp_keywords)
            
            if is_msp_query:
                # Route to database search for MSP queries
                return self._protected_db_search(query)
            else:
                # Route to commodity API for market price queries
                return asyncio.run(fetch_commodity_prices(query))

        commodity_tool = Tool(
            name="Commodity_Price_Check",
            func=price_query_router,
            description="""PRIORITY TOOL: Use this tool FIRST for ANY questions that ask about prices, rates, costs, market rates, or values of ANY agricultural commodities/items.
            
            IMPORTANT ROUTING LOGIC:
            - MSP/Minimum Support Price queries → searches database for official government MSP rates
            - All other price queries → searches commodity API for current market prices
            
            The tool MUST be used when the query contains words like:
            - price, rate, cost, market, value, expensive, cheap, how much
            - Combined with commodity names (wheat, rice, onion, etc.) and/or location names (states OR cities)
            
            MSP Query Examples (searched in database):
            - "what is MSP of wheat"
            - "minimum support price for rice"
            - "government price of bajra"
            - "MSP rates for 2025"
            - "procurement price of cotton"
            
            Market Price Query Examples (searched via commodity API):
            - "what about price of wheat in punjab" → "Punjab:Wheat"
            - "how much is rice costing in kerala" → "Kerala:Rice"  
            - "tell me onion rates in mumbai" → "Mumbai:Onion"
            - "delhi wheat price" → "Delhi:Wheat"
            - "current market rate of tomato"
            
            This tool supports BOTH state names AND city names for market prices:
            - State names: Punjab, Maharashtra, Gujarat, etc.
            - City names: Mumbai, Delhi, Amritsar, Surat, Pune, etc.
            - The tool automatically maps cities to their states for data retrieval but shows results for the requested city.
            
            DO NOT use Web_Search for price-related queries - ALWAYS use this tool instead."""
        )
        knowledge_base_tool = Tool(name="Knowledge_Base_Search", func=self._protected_db_search, description="Use to search the internal knowledge base for factual info on crops, pests, etc. Input should be a detailed search query.")
        save_memory_tool = Tool.from_function(name="Save_Memory", func=self._save_memory_with_context, args_schema=SaveMemoryInput, description="Use when the user explicitly asks to save or remember a fact or preference. The input is the information to remember.")
        
        
        
        web_search_tool = Tool(
            name="Web_Search",
            func=self._protected_web_search,
            description="Use as a backup tool when no answer comes from any other tools. NEVER use for price/rate/cost queries - use Commodity_Price_Check for those instead. If no valid answer comes from web search, it will automatically pass to generative QA."
        )
        
        generative_qa_tool = Tool(
            name="Generative_QA", 
            func=self._generative_qa_wrapper, 
            description="""Use ONLY when database search fails and the query is NOT about current market prices or rates (use Commodity_Price_Check for those).
            This tool provides general information about farming topics like:
            - Farming techniques
            - Pest control
            - Crop diseases
            - Agricultural best practices
            Return the response directly without referencing this tool."""
        )
        
        market_prediction_tool = Tool(
            name="Market_Trend_Analysis",
            func=lambda query: asyncio.run(get_market_trend_analysis(query.split(':')[0], query.split(':')[1])),
            description="""Use this tool to predict market trends for a commodity in a specific Indian state.
            Use when the user asks about the future price, trend, or forecast of a commodity.
            The input must be in the format 'state:commodity'.
            Examples:
            - "what is the future of wheat in punjab" -> "Punjab:Wheat"
            - "predict onion prices in maharashtra" -> "Maharashtra:Onion"
            """
        )

        return [commodity_tool, weather_crop_tool, weather_tool, knowledge_base_tool, save_memory_tool, generative_qa_tool, web_search_tool, market_prediction_tool]
