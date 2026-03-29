import sqlite3
import pandas as pd

def inspect_policies_db():
    """Connects to the policies database and prints its contents."""
    db_path = "datasets/policies_data.sqlite"
    table_name = "policies_data"
    
    try:
        conn = sqlite3.connect(db_path)
        print(f"Successfully connected to {db_path}")
        
        # Check if the table exists
        cursor = conn.cursor()
        cursor.execute(f"SELECT name FROM sqlite_master WHERE type='table' AND name='{table_name}'")
        if cursor.fetchone() is None:
            print(f"Table '{table_name}' not found in the database.")
            return

        # Read and print the table contents
        df = pd.read_sql_query(f"SELECT * FROM {table_name}", conn)
        if df.empty:
            print(f"The table '{table_name}' is empty.")
        else:
            print(f"Contents of '{table_name}':")
            print(df.to_string())
            
    except sqlite3.Error as e:
        print(f"Database error: {e}")
    finally:
        if conn:
            conn.close()
            print("Database connection closed.")

if __name__ == "__main__":
    inspect_policies_db()
