from fastapi import APIRouter, Depends, HTTPException, Response, status, Cookie
from pydantic import BaseModel
from typing import Optional

from auth.user_auth import signup_user, login_user, get_user_by_username
from auth.token_utils import create_access_token, create_refresh_token, verify_token

router = APIRouter()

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

@router.post("/signup")
def signup(req: SignupRequest, response: Response):
    user_data = req.dict()
    if signup_user(user_data):
        access_token = create_access_token(data={"sub": req.username})
        refresh_token = create_refresh_token(data={"sub": req.username})
        response.set_cookie(key="access_token", value=access_token, httponly=True)
        response.set_cookie(key="refresh_token", value=refresh_token, httponly=True)
        user = get_user_by_username(req.username)
        return {"success": True, "message": "Signup successful!", "user": user}
    else:
        raise HTTPException(status_code=409, detail="Username already exists.")

@router.post("/login")
def login(req: LoginRequest, response: Response):
    user = login_user(req.username, req.password)
    if user:
        access_token = create_access_token(data={"sub": req.username})
        refresh_token = create_refresh_token(data={"sub": req.username})
        response.set_cookie(
            key="access_token",
            value=access_token,
            httponly=True,
            secure=True,
            samesite="none",
            path="/",
        )
        response.set_cookie(
            key="refresh_token",
            value=refresh_token,
            httponly=True,
            secure=True,
            samesite="none",
            path="/",
        )
        return {"success": True, "user": user}
    else:
        raise HTTPException(status_code=401, detail="Invalid username or password.")

@router.post("/refresh_token")
def refresh_token(response: Response, refresh_token: Optional[str] = Cookie(None)):
    if not refresh_token:
        raise HTTPException(status_code=401, detail="Refresh token not found.")
    username = verify_token(refresh_token)
    if not username:
        raise HTTPException(status_code=401, detail="Invalid or expired refresh token.")
    access_token = create_access_token(data={"sub": username})
    response.set_cookie(key="access_token", value=access_token, httponly=True)
    return {"message": "Token refreshed"}

@router.get("/me")
def get_me(access_token: Optional[str] = Cookie(None)):
    if not access_token:
        raise HTTPException(status_code=401, detail="Not authenticated.")
    username = verify_token(access_token)
    if not username:
        raise HTTPException(status_code=401, detail="Invalid or expired token.")
    user = get_user_by_username(username)
    if user:
        return user
    else:
        raise HTTPException(status_code=404, detail="User not found.")
