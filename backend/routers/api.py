import uuid
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import json

from core.nlp_processor import get_structured_output_from_gemini
from core.orchestrator import route_query
from core.history_manager import load_history, append_to_history

router = APIRouter()

class UserProfile(BaseModel):
    name: str
    location: str
    preferences: dict

class ChatRequest(BaseModel):
    message: str
    session_id: str | None = None
    user_id: str
    user_profile: UserProfile

@router.post("/chat")
async def chat_endpoint(request: ChatRequest):
    """
    Handles a user's chat message, processes it, and returns a response.
    """
    print("--- CHAT ENDPOINT HIT ---")
    print(f"Request: {request}")
    user_query = request.message
    user_id = request.user_id
    session_id = request.session_id or str(uuid.uuid4())

    # Retrieve user profile from request
    user_profile = request.user_profile.dict()
    if not user_profile:
        raise HTTPException(status_code=400, detail="User profile is required")

    try:
        # Load history for context
        short_term_history = load_history(user_id, session_id)

        # 1. NLP Layer
        nlp_output = get_structured_output_from_gemini(user_query, short_term_history)
        print(f"\n--- NLP Layer Output ---\n{json.dumps(nlp_output, indent=2)}\n------------------------\n")

        # 2. Orchestrator Layer
        final_output = await route_query(nlp_output, user_query, short_term_history, user_profile)

        # 3. Update History
        append_to_history(user_id, session_id, user_query, final_output)

        return {"response": final_output, "session_id": session_id}

    except Exception as e:
        print(f"An error occurred: {e}")
        raise HTTPException(status_code=500, detail="Failed to process the request.")
