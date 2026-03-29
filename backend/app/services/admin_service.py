
import sqlite3
from app.schemas.admin import UserOut, SessionOut, StatsOut
from pathlib import Path

# Path to database
DB_PATH = str((Path(__file__).parent.parent.parent / "database" / "kisan_db.sqlite").resolve())

def get_all_users():
    users = []
    try:
        if not Path(DB_PATH).exists():
            raise Exception(f"Database file not found at {DB_PATH}")
            
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        try:
            cursor.execute("""
                SELECT id, username
                FROM users
                ORDER BY username
            """)
            for row in cursor.fetchall():
                users.append(UserOut(
                    id=row[0],
                    username=row[1]
                ))
        except sqlite3.OperationalError as e:
            if "no such table" in str(e):
                raise Exception("The users table does not exist. Please run database initialization first.")
            raise e
        finally:
            conn.close()
    except Exception as e:
        print(f"Error fetching users: {e}")
        raise Exception(f"Failed to fetch users: {str(e)}")
    return users

def get_user_by_id(user_id: int):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    user = None
    try:
        cursor.execute("""
            SELECT id, username
            FROM users 
            WHERE id = ?
        """, (user_id,))
        row = cursor.fetchone()
        if row:
            user = UserOut(
                id=row[0],
                username=row[1]
            )
    except Exception as e:
        print(f"Error fetching user: {e}")
    finally:
        conn.close()
    return user

def delete_user_by_id(user_id: int):
    conn = sqlite3.connect(USER_DB_PATH)
    cursor = conn.cursor()
    try:
        cursor.execute("DELETE FROM users WHERE id = ?", (user_id,))
        conn.commit()
        return {"status": "deleted", "user_id": user_id}
    except Exception as e:
        print(f"Error deleting user: {e}")
        return {"status": "error", "error": str(e)}
    finally:
        conn.close()

def get_all_sessions():
    sessions = []
    conn = sqlite3.connect(SESSION_DB_PATH)
    cursor = conn.cursor()
    try:
        # Example: assuming a sessions table exists
        cursor.execute("SELECT session_id, user_id, summary FROM sessions")
        for row in cursor.fetchall():
            sessions.append(SessionOut(session_id=row[0], user_id=row[1], summary=row[2]))
    except Exception as e:
        print(f"Error fetching sessions: {e}")
    finally:
        conn.close()
    return sessions

def get_stats():
    total_users = 0
    total_sessions = 0
    # Count users
    try:
        conn = sqlite3.connect(USER_DB_PATH)
        cursor = conn.cursor()
        cursor.execute("SELECT COUNT(*) FROM users")
        total_users = cursor.fetchone()[0]
        conn.close()
    except Exception as e:
        print(f"Error counting users: {e}")
    # Count sessions
    try:
        conn = sqlite3.connect(SESSION_DB_PATH)
        cursor = conn.cursor()
        cursor.execute("SELECT COUNT(*) FROM sessions")
        total_sessions = cursor.fetchone()[0]
        conn.close()
    except Exception as e:
        print(f"Error counting sessions: {e}")
    return StatsOut(total_users=total_users, total_sessions=total_sessions)
