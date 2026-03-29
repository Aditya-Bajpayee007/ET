#!/usr/bin/env python3

import json
import pandas as pd
from vector_db_loader import load_data_from_json

def test_msp_loading():
    """Test loading MSP data from JSON"""
    
    # Test loading MSP JSON
    print("Testing MSP JSON loading...")
    msp_file = "datasets/msp_2025_json.json"
    df = load_data_from_json(msp_file)
    
    print(f"Loaded {len(df)} rows from MSP data")
    if not df.empty:
        print("First few rows:")
        print(df.head())
        print("\nColumns:", df.columns.tolist())
        
        # Test search for wheat specifically
        wheat_rows = df[df['commodity'].str.contains('Wheat', case=False, na=False)]
        print(f"\nFound {len(wheat_rows)} wheat-related entries:")
        for _, row in wheat_rows.iterrows():
            print(f"- {row['commodity']}: ₹{row['msp_price']}/quintal")
    else:
        print("No data loaded!")

if __name__ == "__main__":
    test_msp_loading()
