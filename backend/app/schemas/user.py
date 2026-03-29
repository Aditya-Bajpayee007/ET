from pydantic import BaseModel
from typing import Optional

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
