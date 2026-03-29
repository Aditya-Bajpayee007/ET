import uuid
import json
from fastapi import HTTPException
from app.schemas.chat import ChatRequest
from core.nlp_processor import get_structured_output_from_gemini
from core.orchestrator import run_agentic_flow
import sqlite3
import os
# Import LangChain message tools to correctly parse the data
from langchain_core.messages import messages_from_dict


DB_FILE = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "database", "user_memory.sqlite")
class ChatService:
    async def handle_chat(self, request: ChatRequest):
        print(f"This is being used: {request}")
        user_query = request.message
        user_id = request.user_id
        session_id = request.session_id or str(uuid.uuid4())
        user_profile = request.user_profile.dict()
        if not user_profile:
            raise HTTPException(status_code=400, detail="User profile is required")
        try:
            # --- Simple file-based short-term history logic ---
            import os, json
            history_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "history")
            os.makedirs(history_dir, exist_ok=True)
            history_file = os.path.join(history_dir, f"short_term_session_{user_id}_{session_id}.json")
            if os.path.exists(history_file):
                with open(history_file, "r") as f:
                    short_term_history = json.load(f)
            else:
                short_term_history = []
            nlp_output = get_structured_output_from_gemini(user_query, short_term_history)
            
            # Extract detected language from NLP output
            detected_language = 'English'  # default fallback
            if isinstance(nlp_output, dict) and 'language_detected' in nlp_output:
                detected_language = nlp_output['language_detected']
                print(f"🌐 Language detected: {detected_language}")
            else:
                print(f"⚠️ Could not detect language from NLP output: {nlp_output}")
            
            # Pass detected language to the agentic flow
            final_output = await run_agentic_flow(user_id, user_query, session_id, user_profile, detected_language)
            # Append to history
            short_term_history.append({"user": user_query, "bot": final_output})
            with open(history_file, "w") as f:
                json.dump(short_term_history, f)
            return {"response": final_output, "session_id": session_id}
        except Exception as e:
            print(f"An error occurred: {e}")
            raise HTTPException(status_code=500, detail="Failed to process the request.")

    async def get_history(self, user_id: str, session_id: str, user_profile=None, user_query=None):
        """
        Retrieves the chat history for a given session_id and user_id from the SQLite database.
        If DB fails or is empty, calls gen QA (run_agentic_flow) and returns its answer.
        """
        try:
            print(f"Fetching history from DB for session_id: {session_id}, user_id: {user_id}")
            print(f"Using DB file: {DB_FILE}")
            conn = sqlite3.connect(DB_FILE)
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()

            # Query the database for all messages matching the session_id and user_id
            cursor.execute(
                "SELECT message_json FROM chat_history WHERE session_id = ? AND user_id = ? ORDER BY timestamp ASC",
                (session_id, user_id),
            )
            rows = cursor.fetchall()
            conn.close()

            if not rows:
                # If no DB history, call gen QA if user_query and user_profile are provided
                if user_query and user_profile:
                    print("No DB history found, calling gen QA...")
                    # Detect language from user query
                    from core.nlp_processor import get_structured_output_from_gemini
                    nlp_output = get_structured_output_from_gemini(user_query, [])
                    detected_language = 'English'  # default fallback
                    if isinstance(nlp_output, dict) and 'language_detected' in nlp_output:
                        detected_language = nlp_output['language_detected']
                    
                    # Enhanced QA with location and weather context
                    answer = await self._enhanced_qa_with_context(user_id, user_query, session_id, user_profile, detected_language)
                    return {"history": [{"role": "assistant", "content": answer}]}
                return {"history": []}

            # The data is stored as a JSON string, so we parse it
            history_dicts = [json.loads(row['message_json']) for row in rows]

            # Convert LangChain's complex message format to the simple {role, content}
            simplified_history = []
            messages = messages_from_dict(history_dicts)
            for msg in messages:
                role = "user" if msg.type == 'human' else "assistant"
                simplified_history.append({"role": role, "content": msg.content})

            # Check for fallback/DB failure message in the last assistant response
            fallback_phrases = [
                "unable to find information",
                "did not yield any results",
                "could you try rephrasing",
                "I apologize, but I am unable to find information",
                "consider consulting other sources",
                "please consult other sources",
                "refer to other sources",
                "check other sources"
            ]
            if simplified_history and simplified_history[-1]["role"] == "assistant":
                last_content = simplified_history[-1]["content"].lower()
                if any(phrase in last_content for phrase in fallback_phrases):
                    if user_query and user_profile:
                        print("Fallback answer detected (including 'other sources'), calling enhanced QA...")
                        # Detect language from user query
                        from core.nlp_processor import get_structured_output_from_gemini
                        nlp_output = get_structured_output_from_gemini(user_query, [])
                        detected_language = 'English'  # default fallback
                        if isinstance(nlp_output, dict) and 'language_detected' in nlp_output:
                            detected_language = nlp_output['language_detected']
                        
                        # Enhanced QA with location and weather context
                        answer = await self._enhanced_qa_with_context(user_id, user_query, session_id, user_profile, detected_language)
                        return {"history": [{"role": "assistant", "content": answer}]}

            # The data is stored as a JSON string, so we parse it
            history_dicts = [json.loads(row['message_json']) for row in rows]

            # Convert LangChain's complex message format to the simple {role, content}
            simplified_history = []
            messages = messages_from_dict(history_dicts)
            for msg in messages:
                role = "user" if msg.type == 'human' else "assistant"
                simplified_history.append({"role": role, "content": msg.content})

            return {"history": simplified_history}

        except Exception as e:
            print(f"Error retrieving history for session {session_id}, user {user_id}: {e}")
            # On DB error, call enhanced QA if user_query and user_profile are provided
            if user_query and user_profile:
                print("DB error, calling enhanced QA...")
                # Detect language from user query
                from core.nlp_processor import get_structured_output_from_gemini
                nlp_output = get_structured_output_from_gemini(user_query, [])
                detected_language = 'English'  # default fallback
                if isinstance(nlp_output, dict) and 'language_detected' in nlp_output:
                    detected_language = nlp_output['language_detected']
                
                # Enhanced QA with location and weather context
                answer = await self._enhanced_qa_with_context(user_id, user_query, session_id, user_profile, detected_language)
                return {"history": [{"role": "assistant", "content": answer}]}
            raise HTTPException(status_code=500, detail="Failed to retrieve history.")

    async def _enhanced_qa_with_context(self, user_id: str, user_query: str, session_id: str, user_profile: dict, detected_language: str):
        """
        Enhanced QA that includes location, plot size, and current weather context
        """
        try:
            from tools.generative_qa import get_gemini_response
            from tools.weather_api import get_weather
            from core.memory_manager import get_relevant_preferences
            import json

            # Setup user context
            relevant_memories = get_relevant_preferences(user_id, user_query)
            enhanced_context = {**user_profile, "relevant_preferences": relevant_memories}
            
            # Get user location from profile
            user_location = None
            if user_profile and user_profile.get('location'):
                user_location = user_profile['location']
                enhanced_context['current_location'] = user_location
            
            # Add plot size information if available
            if user_profile and user_profile.get('plot_size'):
                enhanced_context['plot_size'] = user_profile['plot_size']
            elif user_profile and user_profile.get('preferences', {}).get('plot_size'):
                enhanced_context['plot_size'] = user_profile['preferences']['plot_size']
                
            # Fetch current weather data if location is available
            if user_location:
                try:
                    print(f"[Enhanced QA] Fetching weather for location: {user_location}")
                    weather_data = await get_weather(user_location)
                    
                    if weather_data and not weather_data.startswith('{"error"'):
                        # Parse weather JSON and create readable summary
                        weather_json = json.loads(weather_data) if isinstance(weather_data, str) else weather_data
                        
                        if not weather_json.get('error'):
                            temp = weather_json.get('main', {}).get('temp', 'N/A')
                            humidity = weather_json.get('main', {}).get('humidity', 'N/A')
                            conditions = weather_json.get('weather', [{}])[0].get('description', 'N/A')
                            wind_speed = weather_json.get('wind', {}).get('speed', 'N/A')
                            
                            weather_summary = f"""Current Weather in {user_location}:
- Temperature: {temp}°C
- Humidity: {humidity}%  
- Conditions: {conditions}
- Wind Speed: {wind_speed} m/s"""
                            
                            enhanced_context['weather_data'] = weather_summary
                            print(f"[Enhanced QA] Added weather context: {weather_summary}")
                        else:
                            print(f"[Enhanced QA] Weather API returned error: {weather_json.get('error')}")
                    else:
                        print(f"[Enhanced QA] Could not fetch weather data")
                except Exception as weather_e:
                    print(f"[Enhanced QA] Failed to fetch weather: {weather_e}")
            
            # Generate response with enhanced context
            answer = get_gemini_response(
                user_query,
                history=None,
                language=detected_language,
                context=enhanced_context,
            )
            
            return answer
            
        except Exception as e:
            print(f"Enhanced QA failed: {e}")
            # Fall back to regular agentic flow
            return await run_agentic_flow(user_id, user_query, session_id, user_profile, detected_language)

    async def get_recent_chats(self, user_id: str):
        """
        Retrieves all unique session_ids for a given user_id from the SQLite database, ordered by most recent message.
        """
        try:
            conn = sqlite3.connect(DB_FILE)
            cursor = conn.cursor()
            cursor.execute(
                """
                SELECT session_id
                FROM chat_history
                WHERE user_id = ?
                GROUP BY session_id
                ORDER BY MAX(timestamp) DESC
                """,
                (user_id,)
            )
            rows = cursor.fetchall()
            conn.close()
            chats = [{"session_id": row[0]} for row in rows]
            return {"chats": chats}
        except Exception as e:
            print(f"Error retrieving recent chats for user {user_id}: {e}")
            raise HTTPException(status_code=500, detail="Failed to retrieve recent chats.")