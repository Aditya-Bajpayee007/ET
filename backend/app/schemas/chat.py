from pydantic import BaseModel
from typing import Optional

class UserProfile(BaseModel):
    name: str
    location: str
    preferences: dict

class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None
    user_id: str
    user_profile: UserProfile
