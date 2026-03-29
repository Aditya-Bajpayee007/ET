from pydantic import BaseModel

class UserOut(BaseModel):
    id: int
    username: str

class SessionOut(BaseModel):
    session_id: str
    user_id: int
    summary: str

class StatsOut(BaseModel):
    total_users: int
    total_sessions: int
