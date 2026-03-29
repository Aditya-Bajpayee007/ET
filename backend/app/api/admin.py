from fastapi import APIRouter, HTTPException
from app.services.admin_service import (
    get_all_users, get_user_by_id, delete_user_by_id,
    get_all_sessions, get_stats
)
from app.schemas.admin import UserOut, SessionOut, StatsOut

# No prefix here, since prefix is added in main.py
router = APIRouter(tags=["admin"])

@router.get("/users", response_model=list[UserOut])
def list_users():
    return get_all_users()

@router.get("/users/{user_id}", response_model=UserOut)
def get_user(user_id: int):
    user = get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@router.delete("/users/{user_id}")
def delete_user(user_id: int):
    result = delete_user_by_id(user_id)
    if not result:
        raise HTTPException(status_code=404, detail="User not found")
    return {"detail": "User deleted successfully"}

@router.get("/sessions", response_model=list[SessionOut])
def list_sessions():
    return get_all_sessions()

@router.get("/stats", response_model=StatsOut)
def get_stats_view():
    return get_stats()
