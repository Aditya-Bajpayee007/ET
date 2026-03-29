#!/usr/bin/env python3
"""
Quick test script for city-to-state mapping functionality
"""
import sys
import os

# Add the tools directory to the path
sys.path.append(os.path.join(os.path.dirname(__file__), 'tools'))

from commodity_api import map_city_to_state

def test_city_mapping():
    """Test the city-to-state mapping functionality"""
    test_cases = [
        ("Mumbai", "Onion"),
        ("Delhi", "Wheat"), 
        ("Amritsar", "Rice"),
        ("Pune", "Tomato"),
        ("Maharashtra", "Cotton"),  # State should work as before
        ("Punjab", "Wheat"),  # State should work as before
        ("Surat", "Cotton"),
        ("Kolkata", "Rice"),
        ("Hyderabad", "Rice"),
        ("Bangalore", "Tomato"),
        ("Chennai", "Rice")
    ]
    
    print("🧪 Testing City-to-State Mapping:")
    print("=" * 50)
    
    for location, commodity in test_cases:
        try:
            api_state, display_location = map_city_to_state(location)
            print(f"✅ Input: {location:12} -> API State: {api_state:15}, Display: {display_location}")
        except Exception as e:
            print(f"❌ Error with {location}: {e}")
        
    print("\n✅ City mapping test completed!")

if __name__ == "__main__":
    test_city_mapping()
