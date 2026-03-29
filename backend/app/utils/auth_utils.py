import sqlite3
import os
from passlib.context import CryptContext
from typing import Optional
from app.schemas.user import SignupRequest

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "database", "kisan_db.sqlite")
pwd_context = CryptContext(schemes=["bcrypt"])

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_user(req: SignupRequest) -> Optional[dict]:
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    try:
        c.execute('''INSERT INTO users (username, password, name, state, city, phone, email, landarea, income) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)''', (
            req.username,
            get_password_hash(req.password),
            req.name,
            req.state,
            req.city,
            req.phone,
            req.email,
            req.landarea,
            req.income
        ))
        conn.commit()
        return get_user_by_username(req.username)
    except sqlite3.IntegrityError:
        return None
    finally:
        conn.close()

def authenticate_user(username: str, password: str) -> Optional[dict]:
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('SELECT * FROM users WHERE username=?', (username,))
    row = c.fetchone()
    if not row:
        conn.close()
        return None
    if not verify_password(password, row[2]):
        conn.close()
        return None
    user = get_user_by_username(username)
    conn.close()
    return user

def get_user_by_username(username: str) -> Optional[dict]:
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('SELECT username, name, state, city, phone, email, landarea, income, created_at FROM users WHERE username=?', (username,))
    row = c.fetchone()
    conn.close()
    if row:
        return dict(zip(['username', 'name', 'state', 'city', 'phone', 'email', 'landarea', 'income', 'created_at'], row))
    return None
