import uvicorn
import uuid
from fastapi import FastAPI, Request, HTTPException, Depends, Response, status, Cookie
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import json
import os
import sys

# Add the project root to the Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from vector_db_loader import get_vector_db
from core.nlp_processor import get_structured_output_from_gemini
from auth.user_auth import signup_user, login_user, get_user_by_username
from auth.token_utils import create_access_token, create_refresh_token, verify_token
from core.orchestrator import route_query
from core.history_manager import load_history, append_to_history, get_recent_chats

# --- Initialize Vector DB on Startup ---
print("🚀 Initializing In-Memory Vector DB...")
get_vector_db()
print("✅ Vector DB Loaded.")

app = FastAPI()

# --- CORS Configuration ---
# This allows the frontend (running on a different port) to communicate with the backend.
# Allow all origins for development purposes.
origins = ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Pydantic Models for Request Bodies ---
class UserProfile(BaseModel):
    name: str
    location: str
    preferences: dict

class ChatRequest(BaseModel):
    message: str
    session_id: str | None = None
    user_id: str
    user_profile: UserProfile

class SignupRequest(BaseModel):
    username: str
    password: str
    name: str
    state: str
    city: str
    phone: Optional[str] = None
    email: Optional[str] = None
    landarea: Optional[str] = None
    income: Optional[str] = None

class LoginRequest(BaseModel):
    username: str
    password: str

# --- API Endpoints ---

@app.post("/signup")
def signup(req: SignupRequest, response: Response):
    user_data = req.dict()
    if signup_user(user_data):
        # Log the user in automatically and set the cookie
        access_token = create_access_token(data={"sub": req.username})
        refresh_token = create_refresh_token(data={"sub": req.username})
        response.set_cookie(key="access_token", value=access_token, httponly=True)
        response.set_cookie(key="refresh_token", value=refresh_token, httponly=True)
        # Return the user data along with success message
        user = get_user_by_username(req.username)
        return {"success": True, "message": "Signup successful!", "user": user}
    else:
        raise HTTPException(status_code=409, detail="Username already exists.")

@app.post("/login")
def login(req: LoginRequest, response: Response):
    user = login_user(req.username, req.password)
    if user:
        access_token = create_access_token(data={"sub": req.username})
        refresh_token = create_refresh_token(data={"sub": req.username})
        response.set_cookie(
            key="access_token",
            value=access_token,
            httponly=True,
            secure=True,          # Because you're on HTTP localhost
            samesite="none" ,
            path="/",  # Ensure the cookie is accessible across the app
                   # Best for local dev, or use 'Strict' if no cross-site needed
        )
        response.set_cookie(
            key="refresh_token",
            value=refresh_token,
            httponly=True,
            secure=True,
            samesite="none"  ,
            path="/",
        )
        return {"success": True, "user": user}
    else:
        raise HTTPException(status_code=401, detail="Invalid username or password.")

@app.post("/refresh_token")
def refresh_token(response: Response, refresh_token: Optional[str] = Cookie(None)):
    print(f"Refresh token received: {refresh_token}")
    if not refresh_token:
        print("Refresh token not found.")
        raise HTTPException(status_code=401, detail="Refresh token not found.")
    username = verify_token(refresh_token)
    print(f"Username from refresh token: {username}")
    if not username:
        raise HTTPException(status_code=401, detail="Invalid or expired refresh token.")
    access_token = create_access_token(data={"sub": username})
    response.set_cookie(key="access_token", value=access_token, httponly=True)
    return {"message": "Token refreshed"}

@app.get("/me")
def get_me(access_token: Optional[str] = Cookie(None)):
    print(f"Access token received: {access_token}")
    if not access_token:
        print("Access token not found.")
        raise HTTPException(status_code=401, detail="Not authenticated.")
    username = verify_token(access_token)
    print(f"Username from access token: {username}")
    if not username:
        raise HTTPException(status_code=401, detail="Invalid or expired token.")
    user = get_user_by_username(username)
    if user:
        return user
    else:
        raise HTTPException(status_code=404, detail="User not found.")

@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    """
    Handles a user's chat message, processes it, and returns a response.
    """
    user_query = request.message
    print(f"User query received: {request}")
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
        print(f"\n--- Final Output from Orchestrator ---\n{final_output}\n-------------------------------------\n")

        # 3. Update History
        append_to_history(user_id, session_id, user_query, final_output)

        return {"response": final_output, "session_id": session_id}

    except Exception as e:
        print(f"An error occurred: {e}")
        raise HTTPException(status_code=500, detail="Failed to process the request.")

@app.get("/history/{user_id}/{session_id}")
async def get_history_endpoint(user_id: str, session_id: str):
    """
    Retrieves the chat history for a given user and session.
    """
    try:
        history = load_history(user_id, session_id)
        return {"history": history}
    except FileNotFoundError:
        return {"history": []}
    except Exception as e:
        print(f"An error occurred while fetching history: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve history.")

@app.get("/chats/{user_id}")
async def get_chats_endpoint(user_id: str):
    """
    Retrieves a list of recent chats for a given user.
    """
    try:
        recent_chats = get_recent_chats(user_id)
        return {"chats": recent_chats}
    except Exception as e:
        print(f"An error occurred while fetching recent chats: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve recent chats.")

# --- Uvicorn Server Execution ---
if __name__ == "__main__":
    print("ðŸš€ Starting KisanMitra Backend Server with auto-reload...")
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
