#!/usr/bin/env python3
import os
import aiohttp
import csv
import io
import logging
import sys
import argparse
from typing import Optional, List, Dict, Any
from datetime import datetime, timedelta
import re
import asyncio

# --- Configuration ---
API_BASE_URL = "https://api.data.gov.in/resource/35985678-0d79-46b4-9ed6-6f13308a1d24"
# Use env var if provided, otherwise fall back to the key in the script (still not recommended for production)
DEFAULT_API_KEY = "579b464db66ec23bdd000001626783f8324c4396504b6f223b78151b"
API_KEY = os.getenv("DATA_GOV_API_KEY", DEFAULT_API_KEY)

# Limits for pagination to avoid runaway fetches
PAGE_LIMIT = 1000
MAX_TOTAL_RECORDS_TO_FETCH = 5000

# Set up logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# City to State mapping for Indian cities
CITY_TO_STATE_MAP = {
    # Major cities and their states - normalized to title case
    # Maharashtra
    "Mumbai": "Maharashtra", "Pune": "Maharashtra", "Nagpur": "Maharashtra", "Thane": "Maharashtra",
    "Nashik": "Maharashtra", "Aurangabad": "Maharashtra", "Solapur": "Maharashtra", "Amravati": "Maharashtra",
    "Kolhapur": "Maharashtra", "Sangli": "Maharashtra", "Jalgaon": "Maharashtra", "Akola": "Maharashtra",
    "Latur": "Maharashtra", "Dhule": "Maharashtra", "Ahmednagar": "Maharashtra", "Chandrapur": "Maharashtra",
    "Parbhani": "Maharashtra", "Ichalkaranji": "Maharashtra", "Jalna": "Maharashtra", "Ambajogai": "Maharashtra",
    "Bhusawal": "Maharashtra", "Panvel": "Maharashtra", "Badlapur": "Maharashtra", "Beed": "Maharashtra",
    "Gondia": "Maharashtra", "Satara": "Maharashtra", "Barshi": "Maharashtra", "Yavatmal": "Maharashtra",
    "Achalpur": "Maharashtra", "Osmanabad": "Maharashtra", "Nanded": "Maharashtra", "Wardha": "Maharashtra",
    
    # Punjab
    "Amritsar": "Punjab", "Ludhiana": "Punjab", "Jalandhar": "Punjab", "Patiala": "Punjab",
    "Bathinda": "Punjab", "Mohali": "Punjab", "Firozpur": "Punjab", "Batala": "Punjab",
    "Pathankot": "Punjab", "Moga": "Punjab", "Abohar": "Punjab", "Malerkotla": "Punjab",
    "Khanna": "Punjab", "Phagwara": "Punjab", "Muktsar": "Punjab", "Barnala": "Punjab",
    "Rajpura": "Punjab", "Hoshiarpur": "Punjab", "Kapurthala": "Punjab", "Faridkot": "Punjab",
    
    # Gujarat
    "Ahmedabad": "Gujarat", "Surat": "Gujarat", "Vadodara": "Gujarat", "Rajkot": "Gujarat",
    "Bhavnagar": "Gujarat", "Jamnagar": "Gujarat", "Gandhinagar": "Gujarat", "Junagadh": "Gujarat",
    "Gandhidham": "Gujarat", "Anand": "Gujarat", "Morbi": "Gujarat", "Nadiad": "Gujarat",
    "Bharuch": "Gujarat", "Mehsana": "Gujarat", "Bhuj": "Gujarat", "Porbandar": "Gujarat",
    "Palanpur": "Gujarat", "Vapi": "Gujarat", "Godhra": "Gujarat", "Veraval": "Gujarat",
    
    # Karnataka
    "Bangalore": "Karnataka", "Bengaluru": "Karnataka", "Mysore": "Karnataka", "Hubli": "Karnataka",
    "Mangalore": "Karnataka", "Belgaum": "Karnataka", "Gulbarga": "Karnataka", "Davanagere": "Karnataka",
    "Bellary": "Karnataka", "Bijapur": "Karnataka", "Shimoga": "Karnataka", "Tumkur": "Karnataka",
    "Raichur": "Karnataka", "Bidar": "Karnataka", "Hospet": "Karnataka", "Hassan": "Karnataka",
    "Gadag": "Karnataka", "Udupi": "Karnataka", "Bagalkot": "Karnataka", "Robertson Pet": "Karnataka",
    
    # Tamil Nadu
    "Chennai": "Tamil Nadu", "Coimbatore": "Tamil Nadu", "Madurai": "Tamil Nadu", "Tiruchirappalli": "Tamil Nadu",
    "Salem": "Tamil Nadu", "Tirunelveli": "Tamil Nadu", "Tirupur": "Tamil Nadu", "Ranipet": "Tamil Nadu",
    "Nagercoil": "Tamil Nadu", "Thanjavur": "Tamil Nadu", "Vellore": "Tamil Nadu", "Kancheepuram": "Tamil Nadu",
    "Erode": "Tamil Nadu", "Tiruvannamalai": "Tamil Nadu", "Pollachi": "Tamil Nadu", "Rajapalayam": "Tamil Nadu",
    "Sivakasi": "Tamil Nadu", "Pudukkottai": "Tamil Nadu", "Neyveli": "Tamil Nadu", "Nagapattinam": "Tamil Nadu",
    
    # Uttar Pradesh
    "Lucknow": "Uttar Pradesh", "Kanpur": "Uttar Pradesh", "Ghaziabad": "Uttar Pradesh", "Agra": "Uttar Pradesh",
    "Meerut": "Uttar Pradesh", "Varanasi": "Uttar Pradesh", "Allahabad": "Uttar Pradesh", "Prayagraj": "Uttar Pradesh",
    "Bareilly": "Uttar Pradesh", "Aligarh": "Uttar Pradesh", "Moradabad": "Uttar Pradesh", "Saharanpur": "Uttar Pradesh",
    "Gorakhpur": "Uttar Pradesh", "Noida": "Uttar Pradesh", "Firozabad": "Uttar Pradesh", "Jhansi": "Uttar Pradesh",
    "Muzaffarnagar": "Uttar Pradesh", "Mathura": "Uttar Pradesh", "Rampur": "Uttar Pradesh", "Shahjahanpur": "Uttar Pradesh",
    
    # West Bengal
    "Kolkata": "West Bengal", "Howrah": "West Bengal", "Durgapur": "West Bengal", "Asansol": "West Bengal",
    "Siliguri": "West Bengal", "Malda": "West Bengal", "Bardhaman": "West Bengal", "Baharampur": "West Bengal",
    "Habra": "West Bengal", "Kharagpur": "West Bengal", "Shantipur": "West Bengal", "Dankuni": "West Bengal",
    "Dhulian": "West Bengal", "Ranaghat": "West Bengal", "Haldia": "West Bengal", "Raiganj": "West Bengal",
    
    # Rajasthan
    "Jaipur": "Rajasthan", "Jodhpur": "Rajasthan", "Udaipur": "Rajasthan", "Kota": "Rajasthan",
    "Bikaner": "Rajasthan", "Ajmer": "Rajasthan", "Bhilwara": "Rajasthan", "Alwar": "Rajasthan",
    "Bharatpur": "Rajasthan", "Pali": "Rajasthan", "Barmer": "Rajasthan", "Sikar": "Rajasthan",
    "Tonk": "Rajasthan", "Kishangarh": "Rajasthan", "Beawar": "Rajasthan", "Hanumangarh": "Rajasthan",
    
    # Haryana
    "Faridabad": "Haryana", "Gurgaon": "Haryana", "Gurugram": "Haryana", "Panipat": "Haryana",
    "Ambala": "Haryana", "Yamunanagar": "Haryana", "Rohtak": "Haryana", "Hisar": "Haryana",
    "Karnal": "Haryana", "Sonipat": "Haryana", "Panchkula": "Haryana", "Bhiwani": "Haryana",
    "Sirsa": "Haryana", "Bahadurgarh": "Haryana", "Jind": "Haryana", "Thanesar": "Haryana",
    
    # Madhya Pradesh
    "Bhopal": "Madhya Pradesh", "Indore": "Madhya Pradesh", "Gwalior": "Madhya Pradesh", "Jabalpur": "Madhya Pradesh",
    "Ujjain": "Madhya Pradesh", "Sagar": "Madhya Pradesh", "Dewas": "Madhya Pradesh", "Satna": "Madhya Pradesh",
    "Ratlam": "Madhya Pradesh", "Rewa": "Madhya Pradesh", "Murwara": "Madhya Pradesh", "Singrauli": "Madhya Pradesh",
    "Burhanpur": "Madhya Pradesh", "Khandwa": "Madhya Pradesh", "Morena": "Madhya Pradesh", "Bhind": "Madhya Pradesh",
    
    # Kerala
    "Thiruvananthapuram": "Kerala", "Kochi": "Kerala", "Kozhikode": "Kerala", "Kollam": "Kerala",
    "Thrissur": "Kerala", "Alappuzha": "Kerala", "Palakkad": "Kerala", "Kannur": "Kerala",
    "Kasaragod": "Kerala", "Kottayam": "Kerala", "Malappuram": "Kerala", "Pathanamthitta": "Kerala",
    "Idukki": "Kerala", "Ernakulam": "Kerala", "Wayanad": "Kerala", "Cochin": "Kerala",
    
    # Andhra Pradesh & Telangana
    "Hyderabad": "Telangana", "Visakhapatnam": "Andhra Pradesh", "Vijayawada": "Andhra Pradesh", "Guntur": "Andhra Pradesh",
    "Nellore": "Andhra Pradesh", "Kurnool": "Andhra Pradesh", "Rajahmundry": "Andhra Pradesh", "Tirupati": "Andhra Pradesh",
    "Kakinada": "Andhra Pradesh", "Eluru": "Andhra Pradesh", "Anantapur": "Andhra Pradesh", "Vizianagaram": "Andhra Pradesh",
    "Warangal": "Telangana", "Nizamabad": "Telangana", "Khammam": "Telangana", "Karimnagar": "Telangana",
    
    # Other states
    "Patna": "Bihar", "Gaya": "Bihar", "Bhagalpur": "Bihar", "Muzaffarpur": "Bihar",
    "Bhubaneswar": "Odisha", "Cuttack": "Odisha", "Rourkela": "Odisha", "Berhampur": "Odisha",
    "Ranchi": "Jharkhand", "Jamshedpur": "Jharkhand", "Dhanbad": "Jharkhand", "Bokaro": "Jharkhand",
    "Guwahati": "Assam", "Dibrugarh": "Assam", "Jorhat": "Assam", "Nagaon": "Assam",
    "Dehradun": "Uttarakhand", "Haridwar": "Uttarakhand", "Roorkee": "Uttarakhand", "Haldwani": "Uttarakhand",
    "Shimla": "Himachal Pradesh", "Dharamshala": "Himachal Pradesh", "Solan": "Himachal Pradesh", "Mandi": "Himachal Pradesh",
    "Jammu": "Jammu and Kashmir", "Srinagar": "Jammu and Kashmir", "Anantnag": "Jammu and Kashmir",
    "Panaji": "Goa", "Margao": "Goa", "Vasco": "Goa",
    "Gangtok": "Sikkim",
    "Agartala": "Tripura",
    "Imphal": "Manipur",
    "Aizawl": "Mizoram",
    "Kohima": "Nagaland", "Dimapur": "Nagaland",
    "Itanagar": "Arunachal Pradesh",
    "Shillong": "Meghalaya",
    "New Delhi": "Delhi", "Delhi": "Delhi",
}


def parse_date_filter(time_filter: Optional[str]) -> Optional[str]:
    """
    Parse various time filter formats and return DD/MM/YYYY format for API.
    Accepts: 'latest', 'all', 'today', 'yesterday', 'YYYY-MM-DD', 'YYYY-MM', 'DD/MM/YYYY', 'MM/DD/YYYY', etc.
    Returns None for 'latest' or 'all' (no filter).
    """
    if not time_filter:
        return None

    tf = time_filter.strip().lower()
    if tf in ("latest", "all"):
        return None

    if tf == "today":
        return datetime.now().strftime("%d/%m/%Y")
    if tf == "yesterday":
        return (datetime.now() - timedelta(days=1)).strftime("%d/%m/%Y")

    # Try explicit parsing with a set of formats (prefer unambiguous formats first)
    # Handle YYYY-MM (year-month) as a special case (use first day of month)
    if re.fullmatch(r"\d{4}-\d{2}", time_filter):
        try:
            dt = datetime.strptime(time_filter + "-01", "%Y-%m-%d")
            return dt.strftime("%d/%m/%Y")
        except Exception:
            return None

    tried_formats = [
        ("%Y-%m-%d",), ("%d-%m-%Y",), ("%d/%m/%Y",), ("%m/%d/%Y",), ("%Y/%m/%d",)
    ]

    for fmt_tuple in tried_formats:
        fmt = fmt_tuple[0]
        try:
            dt = datetime.strptime(time_filter, fmt)
            return dt.strftime("%d/%m/%Y")
        except ValueError:
            continue

    # As a last resort, try to parse using any digits in the string (very lenient)
    digits = re.findall(r"\d+", time_filter)
    try:
        if len(digits) == 3:
            # try treat as YYYY MM DD or DD MM YYYY depending on first token length
            if len(digits[0]) == 4:
                dt = datetime(int(digits[0]), int(digits[1]), int(digits[2]))
            else:
                dt = datetime(int(digits[2]), int(digits[1]), int(digits[0]))
            return dt.strftime("%d/%m/%Y")
    except Exception:
        pass

    return None


def try_parse_date(date_str: str) -> Optional[datetime]:
    """Try common date formats and return a datetime or None."""
    if not date_str:
        return None
    for fmt in ("%d/%m/%Y", "%Y-%m-%d", "%d-%m-%Y", "%m/%d/%Y"):
        try:
            return datetime.strptime(date_str, fmt)
        except Exception:
            continue
    # fallback: try to parse numbers
    try:
        parts = re.findall(r"\d+", date_str)
        if len(parts) >= 3:
            # guess order: day month year if day <= 31
            d, m, y = map(int, parts[:3])
            if y < 100: # two-digit year
                y += 2000
            # validate month/day ranges
            return datetime(y, m, d)
    except Exception:
        pass
    return None


async def test_api_basic() -> bool:
    """Test basic API connectivity and show available data."""
    print("🔧 Testing API Basic Connectivity...")

    params = {
        "api-key": API_KEY,
        "format": "json",
        "limit": 5
    }

    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(API_BASE_URL, params=params, timeout=15) as response:
                if response.status == 200:
                    data = await response.json()
                    total = data.get('total', 0)
                    records = data.get('records', [])
                    print(f"✅ API Working! Total records known by API: {total}")
                    if records:
                        print(f"✅ Sample record available from: {records[0].get('Arrival_Date', 'Unknown date')}")
                        print(f"✅ States available in sample: {[r.get('State') for r in records[:3]]}")
                        print(f"✅ Commodities available in sample: {[r.get('Commodity') for r in records[:3]]}")
                    # Warn if default/sample key likely in use
                    if API_KEY == DEFAULT_API_KEY and total and total <= 10:
                        print("⚠️ It looks like you are using a sample API key. Generate a personal API key at data.gov.in -> My Account to get full access.")
                    return True
                else:
                    print(f"❌ API returned status: {response.status}")
                    return False
    except Exception as e:
        print(f"❌ API test failed: {e}")
        return False


def normalize_input(text: str, input_type: str) -> str:
    """
    Normalize input text to match API expectations.
    States and Commodities should be title case.
    """
    if not text:
        return text
    
    text = text.strip()
    
    # Convert to title case (first letter of each word capitalized)
    normalized = text.title()
    
    # Handle special cases for common inputs
    if input_type == "commodity":
        # Handle common commodity name variations
        commodity_mapping = {
            "Onion": "Onion",
            "Wheat": "Wheat", 
            "Rice": "Rice",
            "Mataki": "Mataki",
            "Cotton": "Cotton",
            "Tomato": "Tomato",
            "Potato": "Potato",
            "Gram": "Gram",
            "Jowar": "Jowar",
            "Bajra": "Bajra",
            "Maize": "Maize",
            "Sugarcane": "Sugarcane",
            "Groundnut": "Groundnut"
        }
        return commodity_mapping.get(normalized, normalized)
    
    elif input_type == "state":
        # Handle common state name variations
        state_mapping = {
            "Maharashtra": "Maharashtra",
            "Punjab": "Punjab",
            "Rajasthan": "Rajasthan", 
            "Karnataka": "Karnataka",
            "Gujarat": "Gujarat",
            "Haryana": "Haryana",
            "Uttar Pradesh": "Uttar Pradesh",
            "Up": "Uttar Pradesh",
            "Madhya Pradesh": "Madhya Pradesh",
            "Mp": "Madhya Pradesh",
            "Tamil Nadu": "Tamil Nadu",
            "Tn": "Tamil Nadu",
            "West Bengal": "West Bengal",
            "Wb": "West Bengal",
            "Andhra Pradesh": "Andhra Pradesh",
            "Ap": "Andhra Pradesh",
            "Kerala": "Kerala",
            "Odisha": "Odisha",
            "Orissa": "Odisha", # Old name mapping
            "Bihar": "Bihar",
            "Jharkhand": "Jharkhand",
            "Assam": "Assam",
            "Himachal Pradesh": "Himachal Pradesh",
            "Hp": "Himachal Pradesh",
            "Uttarakhand": "Uttarakhand",
            "Chhattisgarh": "Chhattisgarh"
        }
        return state_mapping.get(normalized, normalized)
    
    return normalized


def map_city_to_state(location: str) -> tuple[str, str]:
    """
    Maps a city name to its corresponding state.
    
    Args:
        location (str): City or state name
        
    Returns:
        tuple[str, str]: (actual_state_for_api, display_location_name)
        - actual_state_for_api: State name to use for API call
        - display_location_name: Location name to show in the response
    """
    location = normalize_input(location.strip(), "state")
    
    # Check if it's directly a city in our mapping
    if location in CITY_TO_STATE_MAP:
        state = CITY_TO_STATE_MAP[location]
        return state, location  # Return state for API, city for display
    
    # Check if it's already a state name (case-insensitive check)
    state_names = set(CITY_TO_STATE_MAP.values())
    for state in state_names:
        if location.lower() == state.lower():
            return location, location  # Return state for both API and display
    
    # If not found in mapping, treat as state and return as-is
    return location, location


async def fetch_commodity_prices(state: str, time_filter: str = "latest", commodity: str = "", debug: bool = False) -> str:
    """
    Fetches the single most recent commodity price record for a specific state/city and commodity from data.gov.in.
    Always returns only the latest record available. Supports city names by mapping them to their states.
    
    Args:
        state (str): Name of the state or city (e.g., Maharashtra, Mumbai, Punjab, Amritsar)
        time_filter (str, optional): Time filter for data. Defaults to "latest".
        commodity (str, optional): Name of the commodity (e.g., Wheat, Rice)
        debug (bool, optional): Enable debug output. Defaults to False.
    
    Returns:
        str: Formatted string with commodity price information
    """
    # Parse combined input if commodity is empty
    if not commodity and ":" in state:
        try:
            state, commodity = state.split(":", 1)
        except ValueError:
            pass
            
    if not all([state, commodity]):
        return "❌ Both State/City and Commodity are required."

    # Map city to state and get display location
    original_location = state.strip()
    api_state, display_location = map_city_to_state(original_location)
    
    # Normalize inputs to match API expectations
    api_state = normalize_input(api_state, "state")
    commodity = normalize_input(commodity.strip(), "commodity")
    # Force latest for single record
    time_filter = "latest"

    if debug:
        print(f"🔍 Debug: Original input: '{original_location}' -> Using state: '{api_state}' for API, displaying as: '{display_location}'")
        print(f"🔍 Debug: Searching for '{commodity}' in '{api_state}' for time period '{time_filter}' (single record)")

    params_base = {
        "api-key": API_KEY,
        "format": "json",
        "limit": PAGE_LIMIT
    }

    # add filters
    if api_state.lower() != 'all':
        params_base["filters[State]"] = api_state
    if commodity.lower() != 'all':
        params_base["filters[Commodity]"] = commodity

    all_records: List[Dict[str, Any]] = []
    offset = 0

    try:
        async with aiohttp.ClientSession() as session:
            while True:
                params = dict(params_base)
                if offset:
                    params["offset"] = offset

                if debug:
                    print(f"🔍 Debug: Fetching offset={offset} limit={params['limit']} params={params}")

                async with session.get(API_BASE_URL, params=params, timeout=30) as response:
                    if debug:
                        print(f"🔍 Debug: Response status: {response.status}")
                    response.raise_for_status()

                    # Prefer JSON for easier parsing
                    data = await response.json()
                    records = data.get('records', [])

                    # If API returned CSV for some reason, try to parse text fallback
                    if records is None:
                        text = await response.text()
                        if not text.strip():
                            break
                        csv_file = io.StringIO(text)
                        reader = csv.DictReader(csv_file)
                        records = list(reader)

                    if debug:
                        print(f"🔍 Debug: Received {len(records)} records at offset {offset}")

                    if not records:
                        break

                    all_records.extend(records)

                    # stop if we've fetched enough to find the latest
                    if len(all_records) >= MAX_TOTAL_RECORDS_TO_FETCH:
                        if debug:
                            print(f"🔍 Debug: Reached max fetch limit {MAX_TOTAL_RECORDS_TO_FETCH}")
                        break

                    # if we received fewer than page limit, we are done
                    if len(records) < params['limit']:
                        break

                    # prepare next page
                    offset += params['limit']

    except aiohttp.ClientResponseError as cre:
        logger.error(f"API error: {cre}")
        return f"❌ API error: {cre.status} {cre.message if hasattr(cre, 'message') else ''}"
    except aiohttp.ClientError as e:
        logger.error(f"Network error: {e}")
        return "❌ Network error: Unable to connect to the API. Please check your internet connection."
    except Exception as e:
        logger.error(f"Unexpected error: {e}")
        if debug:
            import traceback
            traceback.print_exc()
        return f"❌ Unexpected error occurred: {str(e)}"

    if not all_records:
        return f"❌ No data available for '{commodity}' in '{display_location}'."

    # Normalize / sanitize keys (some datasets have extra whitespace in keys)
    def normalize_record(rec: Dict[str, Any]) -> Dict[str, Any]:
        return {k.strip(): (v.strip() if isinstance(v, str) else v) for k, v in rec.items()}

    all_records = [normalize_record(r) for r in all_records]

    # Sort by date to get the most recent record
    def _date_key(r):
        return try_parse_date(r.get('Arrival_Date', '') or '') or datetime(1900, 1, 1)

    # Sort all records by date (newest first)
    all_records.sort(key=_date_key, reverse=True)
    
    # Get the most recent record
    latest_record = all_records[0]
    
    # Add a warning if the data is old
    latest_date = _date_key(latest_record)
    today = datetime.now()
    days_old = (today - latest_date).days if latest_date else None
    
    warning_message = ""
    if days_old is not None:
        if days_old > 365:
            years_old = days_old // 365
            warning_message = f"\n⚠️ **Warning**: This data is {years_old} year{'s' if years_old > 1 else ''} old. Prices may have changed significantly."
        elif days_old > 30:
            months_old = days_old // 30
            warning_message = f"\n⚠️ **Warning**: This data is {months_old} month{'s' if months_old > 1 else ''} old. Prices may have changed."

    # Build response text for single record
    market = latest_record.get('Market', 'N/A')
    district = latest_record.get('District', 'N/A')
    min_price = latest_record.get('Min_Price', latest_record.get('Min Price', 'N/A'))
    max_price = latest_record.get('Max_Price', latest_record.get('Max Price', 'N/A'))
    modal_price = latest_record.get('Modal_Price', latest_record.get('Modal Price', 'N/A'))
    variety = latest_record.get('Variety', '')
    grade = latest_record.get('Grade', '')

    # Make price display robust (don't prepend ₹ to N/A)
    def price_str(p):
        if p is None or str(p).strip() == '':
            return 'N/A'
        return f"₹{str(p)}"

    response_str = f"🌾 **{commodity.title()}** price in **{display_location.title()}**:\n\n"
    response_str += f"📍 **District**: {district}\n"
    response_str += f"🏪 **Market**: {market}\n"
    
    if variety and variety.strip() and variety.lower() != 'other':
        response_str += f"🌱 **Variety**: {variety}\n"
    if grade and grade.strip() and grade.upper() != 'FAQ':
        response_str += f"📊 **Grade**: {grade}\n"

    response_str += f"💰 **Prices**: Min: {price_str(min_price)} | Max: {price_str(max_price)} | Modal: {price_str(modal_price)}\n"

    # No summary needed as we're not showing temporal information
    response_str += "\n� **Note**: Prices are indicative and may vary by market conditions."

    return response_str


def get_user_input():
    """Get state and commodity from user with helpful suggestions."""
    print("🌾 Welcome to Indian Commodity Price Fetcher!")
    print("=" * 60)

    print("\n📍 Enter State (examples: Maharashtra, Rajasthan, Karnataka, Punjab, Gujarat)")
    print(" Note: Case doesn't matter - 'punjab', 'PUNJAB', or 'Punjab' all work!")
    state = input("State: ").strip()

    print("\n🌾 Enter Commodity (examples: Onion, Wheat, Rice, Mataki, Cotton, Tomato)")
    print(" Note: Case doesn't matter - 'wheat', 'WHEAT', or 'Wheat' all work!")
    commodity = input("Commodity: ").strip()

    return state, commodity


async def main():
    """Main function with comprehensive options."""
    parser = argparse.ArgumentParser(
        description='Fetch the latest commodity price from Indian Government data.gov.in API',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  python script.py --state "Maharashtra" --commodity "Mataki"
  python script.py --state "Maharashtra" --commodity "Onion"
  python script.py -s "Rajasthan" -c "Wheat" --debug
  python script.py --interactive
        """
    )

    parser.add_argument('--state', '-s', help='State name (e.g., Maharashtra)')
    parser.add_argument('--commodity', '-c', help='Commodity name (e.g., Onion, Wheat)')
    parser.add_argument('--debug', action='store_true', help='Enable debug output')
    parser.add_argument('--interactive', '-i', action='store_true', help='Interactive input mode')
    parser.add_argument('--test', action='store_true', help='Test API connectivity first')

    args = parser.parse_args()

    # Test API first if requested or if no args provided (keeps previous behavior)
    if args.test or (not args.state and not args.interactive):
        api_works = await test_api_basic()
        if not api_works:
            print("❌ API test failed. Please check your internet connection or API key.")
            return
        print()

    # Determine input method
    if args.interactive or (not args.state and not args.commodity):
        state, commodity = get_user_input()
        time_filter = "latest" # Always latest for single record
    elif args.state and args.commodity:
        state = args.state
        time_filter = "latest" # Always latest for single record
        commodity = args.commodity
    else:
        print("❌ Please provide both --state and --commodity, or use --interactive mode")
        print("\nExamples:")
        print(' python script.py --state "Maharashtra" --commodity "Mataki"')
        print(' python script.py --interactive')
        print(' python script.py --test # Test API first')
        return

    # Validate inputs after normalization
    if not all([state.strip(), commodity.strip()]):
        print("❌ Both State and Commodity are required!")
        return

    # Normalize inputs before processing
    state = normalize_input(state, "state")
    commodity = normalize_input(commodity, "commodity")

    # Show search details
    print("\n" + "=" * 70)
    print(f"🔍 Searching for latest: {commodity.title()} in {state.title()}")
    print("=" * 70)

    try:
        result = await fetch_commodity_prices(state, time_filter, commodity, debug=args.debug)
        print(result)

    except KeyboardInterrupt:
        print("\n\n❌ Search cancelled by user.")
    except Exception as e:
        print(f"❌ Error: {e}")
        if args.debug:
            import traceback
            traceback.print_exc()

    print("\n" + "=" * 70)
    print("✅ Search completed!")


if __name__ == '__main__':
    # Show help if no arguments
    if len(sys.argv) == 1:
        print("🌾 Indian Commodity Price Fetcher - Latest Record Only")
        print("=" * 50)
        print("Fetches the single most recent commodity price from data.gov.in API")
        print()
        print("Quick start:")
        print(" python commodity_price_fetcher.py --test # Test API")
        print(" python commodity_price_fetcher.py --interactive # Interactive mode")
        print(' python commodity_price_fetcher.py -s "Maharashtra" -c "Onion" # Direct search')
        print(' python commodity_price_fetcher.py -s "Mumbai" -c "Onion" # City search (maps to Maharashtra)')
        print()
        print("The API contains historical data from Indian mandis (markets)")


# Test function for city mapping
def test_city_mapping():
    """Test the city-to-state mapping functionality"""
    test_cases = [
        ("Mumbai", "Onion"),
        ("Delhi", "Wheat"), 
        ("Amritsar", "Rice"),
        ("Pune", "Tomato"),
        ("Maharashtra", "Cotton"),  # State should work as before
        ("Punjab", "Wheat")  # State should work as before
    ]
    
    print("🧪 Testing City-to-State Mapping:")
    print("=" * 50)
    
    for location, commodity in test_cases:
        api_state, display_location = map_city_to_state(location)
        print(f"Input: {location} -> API State: {api_state}, Display: {display_location}")
        
    print("\n✅ City mapping test completed!")


if __name__ == "__main__":
    # Add test mapping option
    if len(sys.argv) > 1 and sys.argv[1] == "--test-mapping":
        test_city_mapping()
        sys.exit(0)
        print("This version always returns only the most recent record available")
        print("Input is case-insensitive: 'wheat', 'WHEAT', 'Wheat' all work!")
        print("Use --debug flag to see detailed API responses")
        print()
    asyncio.run(main())