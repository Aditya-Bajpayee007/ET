# main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import auth, chat, vapi
from app.api import admin

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins in development
    allow_credentials=True,
    allow_methods=["*"],  # Allow all methods
    allow_headers=["*"],  # Allow all headers
)

# Routers
app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(chat.router, tags=["chat"])
app.include_router(vapi.router, tags=["vapi"])
app.include_router(admin.router, prefix="/admin")

@app.get("/")
async def root():
    """Root endpoint for KisanMitra API"""
    return {
        "message": "Welcome to KisanMitra API",
        "version": "1.0.0",
        "endpoints": {
            "/auth": "Authentication endpoints",
            "/chat": "Chat functionality",
            "/history/{user_id}/{session_id}": "Chat history",
            "/chats/{user_id}": "Recent chats"
        }
    }

# Run only if this file is executed directly
if __name__ == "__main__":
    import uvicorn
    print("🚀 Starting KisanMitra Backend Server with auto-reload...")
    uvicorn.run(
        "app.main:app",
        host="localhost",  # or "127.0.0.1"
        port=8000,
        reload=True
    )
