from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse
from app.schemas.chat import ChatRequest
from app.services.chat_service import ChatService

router = APIRouter()
chat_service = ChatService()

@router.get("/")
async def root_endpoint():
    """Root endpoint for chat API"""
    return {
        "message": "KisanMitra Chat API is running",
        "endpoints": {
            "POST /chat": "Send chat messages",
            "GET /chat": "Chat page info",
            "GET /history/{user_id}/{session_id}": "Get chat history",
            "GET /chats/{user_id}": "Get recent chats"
        }
    }

@router.post("/chat")
async def chat_endpoint(request: ChatRequest):
    return await chat_service.handle_chat(request)

@router.get("/chat")
async def chat_page_endpoint():
    """Handle GET requests to /chat (e.g., when refreshing the chat page)"""
    return {
        "message": "Chat endpoint is ready", 
        "methods": ["POST"],
        "description": "Use POST method to send chat messages"
    }

@router.get("/history/{user_id}/{session_id}")
async def get_history_endpoint(user_id: str, session_id: str):
    return await chat_service.get_history(user_id, session_id)

@router.get("/chats/{user_id}")
async def get_chats_endpoint(user_id: str):
    return await chat_service.get_recent_chats(user_id)

@router.options("/chat")
async def chat_options():
    """Handle OPTIONS requests for CORS preflight"""
    return JSONResponse(
        content={"message": "OK"}, 
        headers={
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
            "Access-Control-Allow-Headers": "*"
        }
    )
