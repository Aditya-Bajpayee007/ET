# core/persistent_memory.py
import sqlite3
import json
import os
from typing import List

# Import base classes from LangChain for compatibility
from langchain.schema import BaseChatMessageHistory
from langchain_core.messages import BaseMessage, messages_from_dict, messages_to_dict

DB_FILE = os.path.join("database", "user_memory.sqlite")

class SQLiteChatMessageHistory(BaseChatMessageHistory):
    """
    A custom chat message history class that stores messages in an SQLite database,
    allowing conversations to be persistent, now with user_id support.
    """
    def __init__(self, session_id: str, user_id: str):
        self.session_id = session_id
        self.user_id = user_id

    @property
    def messages(self) -> List[BaseMessage]:
        """Loads chat messages for the session and user from the database."""
        conn = sqlite3.connect(DB_FILE)
        cursor = conn.cursor()
        cursor.execute(
            "SELECT message_json FROM chat_history WHERE session_id = ? AND user_id = ? ORDER BY timestamp ASC",
            (self.session_id, self.user_id),
        )
        items = [json.loads(row[0]) for row in cursor.fetchall()]
        conn.close()
        return messages_from_dict(items)

    def add_messages(self, messages: List[BaseMessage]) -> None:
        """Saves a list of new messages to the database for the user."""
        conn = sqlite3.connect(DB_FILE)
        cursor = conn.cursor()
        for message in messages:
            cursor.execute(
                "INSERT INTO chat_history (session_id, user_id, message_json) VALUES (?, ?, ?)",
                (self.session_id, self.user_id, json.dumps(messages_to_dict([message])[0])),
            )
        conn.commit()
        conn.close()

    def clear(self) -> None:
        """Clears the history for the session and user from the database."""
        conn = sqlite3.connect(DB_FILE)
        cursor = conn.cursor()
        cursor.execute("DELETE FROM chat_history WHERE session_id = ? AND user_id = ?", (self.session_id, self.user_id))
        conn.commit()
        conn.close()