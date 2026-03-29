# This module handles user authentication and registration for KisanMirta.
# It uses SQLite (kisan_db.sqlite) for storing user data.

from typing import Optional, Dict
import sqlite3
import os
from passlib.context import CryptContext
from .token_utils import create_access_token

# --- Password Hashing Setup ---
pwd_context = CryptContext(schemes=["bcrypt"])

# --- Database Setup ---
DB_PATH = os.path.join(
    os.path.dirname(os.path.dirname(__file__)),
    "database",
    "kisan_db.sqlite"
)

def get_password_hash(password: str) -> str:
    """Hashes a password using bcrypt."""
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verifies a plain password against a hashed password."""
    return pwd_context.verify(plain_password, hashed_password)

def init_user_table():
    """Create the users table if it doesn't exist."""
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            name TEXT NOT NULL,
            state TEXT NOT NULL,
            city TEXT NOT NULL,
            phone TEXT,
            email TEXT,
            landarea TEXT,
            income TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    conn.commit()
    conn.close()

def capitalize_words(s: str) -> str:
    """Capitalize the first letter of each word in a string."""
    return ' '.join(word.capitalize() for word in s.split()) if s else s

def get_user_by_username(username: str) -> Optional[Dict[str, str]]:
    """Fetch user info by username only (no password check)."""
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('''
        SELECT username, name, state, city, phone, email, landarea, income, created_at
        FROM users WHERE username=?
    ''', (username,))
    row = c.fetchone()
    conn.close()
    if row:
        return dict(zip(
            ['username', 'name', 'state', 'city', 'phone', 'email', 'landarea', 'income', 'created_at'],
            row
        ))
    return None

def signup_user(user_data: Dict[str, str]) -> bool:
    """Register a new user. Returns True if successful, False if username exists."""
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    state = capitalize_words(user_data['state'])
    city = capitalize_words(user_data['city'])
    hashed_password = get_password_hash(user_data['password'])
    try:
        c.execute('''
            INSERT INTO users (username, password, name, state, city, phone, email, landarea, income)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            user_data['username'],
            hashed_password,
            user_data['name'],
            state,
            city,
            user_data.get('phone'),
            user_data.get('email'),
            user_data.get('landarea'),
            user_data.get('income')
        ))
        conn.commit()
        return True
    except sqlite3.IntegrityError:
        return False
    finally:
        conn.close()

def login_user(username: str, password: str) -> Optional[Dict[str, str]]:
    """Authenticate a user. Returns user data dict if successful, else None."""
    print(f"Attempting to log in user: {username}")
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    c = conn.cursor()
    try:
        c.execute('SELECT * FROM users WHERE username=?', (username,))
        user_row = c.fetchone()

        if not user_row:
            return None

        if verify_password(password, user_row['password']):
            user_data = get_user_by_username(username)
            access_token = create_access_token(data={"sub": username})
            print(f"Generated Access Token: {access_token}")  # Print the token
            user_data["access_token"] = access_token
            return user_data
        
        return None
    finally:
        conn.close()

# Ensure the table exists when module is imported
init_user_table()
