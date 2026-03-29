import sqlite3
import os

DATASETS_DIR = os.path.dirname(__file__).replace('database', 'datasets')

def add_index(db_filename, table_name, columns):
    db_path = os.path.join(DATASETS_DIR, db_filename)
    conn = sqlite3.connect(db_path)
    c = conn.cursor()
    for col in columns:
        idx_name = f"idx_{table_name}_{col}"
        try:
            c.execute(f"CREATE INDEX IF NOT EXISTS {idx_name} ON {table_name}({col})")
            print(f"Created index {idx_name} on {table_name}({col}) in {db_filename}")
        except Exception as e:
            print(f"Error creating index on {table_name}({col}): {e}")
    conn.commit()
    conn.close()

def main():
    add_index('crop_variety_season_zone.sqlite', 'crop_variety_season_zone', ['crop', 'variety', 'season', 'zone'])
    add_index('policies.sqlite', 'policies', ['name', 'description'])
    add_index('policies_data.sqlite', 'policies_data', ['name', 'description'])

if __name__ == "__main__":
    main()
