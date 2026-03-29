# init_database.py
import sqlite3
import os

DB_FILE = os.path.join("database", "user_memory.sqlite")

def main():
    """Initializes the database and creates the necessary tables."""
    os.makedirs("database", exist_ok=True)

    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()

    # Table for basic, fixed user info
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        user_id TEXT PRIMARY KEY,
        name TEXT,
        location TEXT
    );
    """)

    # UPDATED: Added an 'embedding' column of type BLOB
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS user_preferences (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        preference_key TEXT NOT NULL,
        preference_value TEXT NOT NULL,
        embedding BLOB NOT NULL,
        last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (user_id),
        UNIQUE(user_id, preference_key)
    );
    """)

    conn.commit()
    conn.close()

    print(f"Database '{DB_FILE}' initialized with embedding support.")

if __name__ == "__main__":
    main()
