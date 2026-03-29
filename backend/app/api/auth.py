from fastapi import APIRouter, HTTPException, Response, status, Cookie, Depends
from typing import Optional

from app.schemas.user import SignupRequest, LoginRequest
from app.utils.auth_utils import create_user, authenticate_user, get_user_by_username
def get_current_admin(access_token: Optional[str] = Cookie(None)):
    """
    Dependency to get the current user (no admin check, open for all authenticated users for testing).
    Raises 401 if not authenticated.
    """
    if not access_token:
        raise HTTPException(status_code=401, detail="Not authenticated.")
    username = verify_token(access_token)
    if not username:
        raise HTTPException(status_code=401, detail="Invalid or expired token.")
    user = get_user_by_username(username)
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    return user
from auth.token_utils import create_access_token, create_refresh_token, verify_token

router = APIRouter()

@router.post("/signup")
def signup(req: SignupRequest, response: Response):
    user = create_user(req)
    if not user:
        raise HTTPException(status_code=409, detail="Username already exists.")

    access_token = create_access_token({"sub": req.username})
    refresh_token = create_refresh_token({"sub": req.username})

    # Cookies for authentication
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        samesite="lax",
        secure=False
    )
    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        samesite="lax",
        secure=False
    )

    return {"success": True, "user": user}

@router.post("/login")
def login(req: LoginRequest, response: Response):
    user = authenticate_user(req.username, req.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid username or password.")

    access_token = create_access_token({"sub": req.username})
    refresh_token = create_refresh_token({"sub": req.username})

    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        samesite="lax",  # works locally
        secure=False     # set to True only in HTTPS
    )
    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        secure=False,
        samesite="lax",
        path="/"
    )

    return {"success": True, "user": user}

@router.post("/refresh_token")
def refresh_token(response: Response, refresh_token: Optional[str] = Cookie(None)):
    if not refresh_token:
        raise HTTPException(status_code=401, detail="Refresh token not found.")

    username = verify_token(refresh_token)
    if not username:
        raise HTTPException(status_code=401, detail="Invalid or expired refresh token.")

    access_token = create_access_token({"sub": username})

    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        samesite="lax"
    )

    return {"message": "Token refreshed"}

@router.get("/me")
def get_me(access_token: Optional[str] = Cookie(None)):
    if not access_token:
        raise HTTPException(status_code=401, detail="Not authenticated.")

    username = verify_token(access_token)
    if not username:
        raise HTTPException(status_code=401, detail="Invalid or expired token.")

    user = get_user_by_username(username)
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    return user
