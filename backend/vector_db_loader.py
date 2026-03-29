import sqlite3
import pandas as pd
import json
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import FAISS
from langchain_huggingface import HuggingFaceEmbeddings
import os

# Initialize the embedding model
embedding_model = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")

def get_sqlite_table_name(db_path):
    """Gets the first table name from an SQLite database."""
    conn = sqlite3.connect(db_path)
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
        tables = cursor.fetchall()
        if tables:
            return tables[0][0]
    except Exception as e:
        print(f"Error reading tables from {db_path}: {e}")
    finally:
        conn.close()
    return None

def load_data_from_sqlite(db_path):
    """Loads data from the first table in an SQLite database."""
    table_name = get_sqlite_table_name(db_path)
    if not table_name:
        print(f"No tables found in {db_path}")
        return pd.DataFrame()
        
    conn = sqlite3.connect(db_path)
    try:
        df = pd.read_sql_query(f"SELECT * FROM {table_name}", conn)
    except pd.io.sql.DatabaseError as e:
        print(f"Error loading data from {db_path}, table {table_name}: {e}")
        df = pd.DataFrame()
    finally:
        conn.close()
    return df

def load_data_from_csv(file_path):
    """Loads data from a CSV file."""
    try:
        df = pd.read_csv(file_path)
    except Exception as e:
        print(f"Error loading data from {file_path}: {e}")
        df = pd.DataFrame()
    return df

def load_data_from_json(file_path):
    """Loads data from a JSON file."""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        # Handle MSP JSON structure specifically
        if 'minimum_support_price_2025_26' in data:
            msp_data = data['minimum_support_price_2025_26']
            rows = []
            
            # Process each crop category
            for category, crops in msp_data['crops'].items():
                for crop_info in crops:
                    # Create comprehensive searchable text content
                    commodity_name = crop_info['commodity']
                    price = crop_info['price']
                    
                    # Create searchable text with various terms
                    searchable_content = f"""
                    MSP Minimum Support Price {commodity_name} {price} rupees quintal
                    {commodity_name} MSP is {price} per quintal for marketing season {msp_data['marketing_season']}
                    Government minimum support price for {commodity_name} crop is Rs {price} per quintal
                    {commodity_name} minimum guaranteed price {price} rupees
                    Crop: {commodity_name}, Price: Rs {price}/quintal, Category: {category}
                    Agricultural price support {commodity_name} {price}
                    """.strip()
                    
                    row = {
                        'marketing_season': msp_data['marketing_season'],
                        'currency': msp_data['currency'],
                        'last_updated': msp_data['last_updated'],
                        'category': category,
                        'commodity': commodity_name,
                        'msp_price': price,
                        'sr_no': crop_info['sr_no'],
                        'searchable_content': searchable_content,
                        'content': searchable_content  # For vector search
                    }
                    rows.append(row)
            
            df = pd.DataFrame(rows)
        else:
            # Try to flatten nested JSON for other structures
            if isinstance(data, dict):
                # Try to convert nested dict to flat structure
                flat_data = []
                def flatten_dict(d, parent_key='', sep='_'):
                    items = []
                    for k, v in d.items():
                        new_key = f"{parent_key}{sep}{k}" if parent_key else k
                        if isinstance(v, dict):
                            items.extend(flatten_dict(v, new_key, sep=sep).items())
                        elif isinstance(v, list):
                            for i, item in enumerate(v):
                                if isinstance(item, dict):
                                    items.extend(flatten_dict(item, f"{new_key}{sep}{i}", sep=sep).items())
                                else:
                                    items.append((f"{new_key}{sep}{i}", item))
                        else:
                            items.append((new_key, v))
                    return dict(items)
                
                flat_data.append(flatten_dict(data))
                df = pd.DataFrame(flat_data)
            else:
                df = pd.DataFrame(data)
                
    except Exception as e:
        print(f"Error loading data from {file_path}: {e}")
        df = pd.DataFrame()
    return df

def load_data_from_jsonl(file_path):
    """Loads data from a JSONL (JSON Lines) file."""
    try:
        data = []
        with open(file_path, 'r', encoding='utf-8') as f:
            for line in f:
                if line.strip():  # skip empty lines
                    data.append(json.loads(line))
        df = pd.DataFrame(data)
    except Exception as e:
        print(f"Error loading data from {file_path}: {e}")
        df = pd.DataFrame()
    return df

def load_data_from_txt(file_path):
    """Loads data from a text file."""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            text = f.read()
        df = pd.DataFrame([{'text': text}])
    except Exception as e:
        print(f"Error loading data from {file_path}: {e}")
        df = pd.DataFrame()
    return df

def create_vector_db(persist_directory="./faiss_index"):
    """Creates and saves a FAISS vector database from multiple data sources."""
    # Construct path to datasets directory relative to this script's location
    script_dir = os.path.dirname(os.path.abspath(__file__))
    datasets_path = os.path.join(script_dir, "datasets")
    
    all_texts = []
    all_metadatas = []

    for filename in os.listdir(datasets_path):
        file_path = os.path.join(datasets_path, filename)
        key = os.path.splitext(filename)[0]
        df = pd.DataFrame()

        if filename.endswith(".sqlite"):
            df = load_data_from_sqlite(file_path)
        elif filename.endswith(".csv"):
            df = load_data_from_csv(file_path)
        elif filename.endswith(".json"):
            df = load_data_from_json(file_path)
        elif filename.endswith(".jsonl"):
            df = load_data_from_jsonl(file_path)
        elif filename.endswith(".txt"):
            df = load_data_from_txt(file_path)

        if not df.empty:
            # For MSP data, prioritize searchable content
            if 'content' in df.columns:
                # Use the content field directly for MSP data
                for i, row in df.iterrows():
                    doc_text = str(row['content'])
                    metadata = row.to_dict()
                    metadata['source'] = key
                    all_texts.append(doc_text)
                    all_metadatas.append(metadata)
            elif 'searchable_content' in df.columns:
                # Use searchable_content field
                for i, row in df.iterrows():
                    doc_text = str(row['searchable_content'])
                    metadata = row.to_dict()
                    metadata['source'] = key
                    all_texts.append(doc_text)
                    all_metadatas.append(metadata)
            else:
                # Convert all columns to string and concatenate for text
                df_text = df.astype(str).agg(' | '.join, axis=1)
                for i, row in df.iterrows():
                    doc_texts = df_text.loc[i]
                    metadata = row.to_dict()
                    metadata['source'] = key
                    all_texts.append(doc_texts)
                    all_metadatas.append(metadata)

    if not all_texts:
        print("No data loaded, cannot create vector DB.")
        return None

    text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
    split_texts = text_splitter.create_documents(all_texts, metadatas=all_metadatas)

    vector_db = FAISS.from_documents(split_texts, embedding_model)
    vector_db.save_local(persist_directory)
    print(f"Vector DB created and saved to {persist_directory}")
    return vector_db

# Global variable to hold the loaded vector database
VECTOR_DB = None

def get_vector_db(persist_directory="./faiss_index"):
    """Initializes and returns the vector database, loading it if necessary."""
    global VECTOR_DB
    if VECTOR_DB is None:
        if os.path.exists(persist_directory):
            print(f"Loading existing vector database from {persist_directory}...")
            VECTOR_DB = FAISS.load_local(persist_directory, embedding_model, allow_dangerous_deserialization=True)
            print("Vector database loaded from disk.")
        else:
            print("No existing vector database found. Creating a new one...")
            VECTOR_DB = create_vector_db(persist_directory)
            print("New vector database created and saved.")
    return VECTOR_DB

if __name__ == '__main__':
    # When run directly, this script will create and save the vector DB
    create_vector_db()
    # You can still test loading it
    db = get_vector_db()
    if db:
        print("Vector DB loaded successfully.")
        results = db.similarity_search("paddy crop", k=2)
        print("Example search results:", results)