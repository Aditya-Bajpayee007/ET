#!/usr/bin/env python3
import os
import aiohttp
import logging
from typing import List, Dict, Any
from datetime import datetime, timedelta
import asyncio
import pandas as pd
import io

# --- Configuration ---
API_BASE_URL = "https://api.data.gov.in/resource/35985678-0d79-46b4-9ed6-6f13308a1d24"
DEFAULT_API_KEY = "579b464db66ec23bdd000001626783f8324c4396504b6f223b78151b"
API_KEY = os.getenv("DATA_GOV_API_KEY", DEFAULT_API_KEY)
PAGE_LIMIT = 1000
MAX_TOTAL_RECORDS_TO_FETCH = 5000

# Set up logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

def normalize_input(text: str, input_type: str) -> str:
    """
    Normalize input text to match API expectations.
    """
    if not text:
        return text
    text = text.strip().title()
    return text

async def fetch_price_history(state: str, commodity: str, days: int = 30) -> List[Dict[str, Any]]:
    """
    Fetches commodity price records for a specific state and commodity over a given number of days.
    """
    state = normalize_input(state, "state")
    commodity = normalize_input(commodity, "commodity")

    params_base = {
        "api-key": API_KEY,
        "format": "json",
        "limit": PAGE_LIMIT,
        "filters[State]": state,
        "filters[Commodity]": commodity
    }

    all_records: List[Dict[str, Any]] = []
    offset = 0
    
    end_date = datetime.now()
    start_date = end_date - timedelta(days=days)

    async with aiohttp.ClientSession() as session:
        while len(all_records) < MAX_TOTAL_RECORDS_TO_FETCH:
            params = dict(params_base)
            params["offset"] = offset

            try:
                async with session.get(API_BASE_URL, params=params, timeout=30) as response:
                    response.raise_for_status()
                    data = await response.json()
                    records = data.get('records', [])

                    if not records:
                        break

                    all_records.extend(records)

                    if len(records) < PAGE_LIMIT:
                        break
                    
                    offset += PAGE_LIMIT

            except aiohttp.ClientError as e:
                logger.error(f"API error while fetching history: {e}")
                break

    filtered_records = []
    for rec in all_records:
        try:
            arrival_date = datetime.strptime(rec.get('Arrival_Date', ''), '%d/%m/%Y')
            if start_date <= arrival_date <= end_date:
                filtered_records.append(rec)
        except (ValueError, TypeError):
            continue
            
    return filtered_records

async def fetch_latest_available_records(state: str, commodity: str) -> List[Dict[str, Any]]:
    """Fetches the most recent batch of records available, without a strict date limit."""
    state = normalize_input(state, "state")
    commodity = normalize_input(commodity, "commodity")

    params = {
        "api-key": API_KEY,
        "format": "json",
        "limit": 100,
        "filters[State]": state,
        "filters[Commodity]": commodity,
        "sort[Arrival_Date]": "desc"
    }
    
    records = []
    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(API_BASE_URL, params=params, timeout=30) as response:
                response.raise_for_status()
                data = await response.json()
                records = data.get('records', [])
    except aiohttp.ClientError as e:
        logger.error(f"API error while fetching latest records: {e}")

    return records

def process_data_for_analysis(records: List[Dict[str, Any]]) -> str:
    """
    Processes list of records into a string format suitable for AI analysis.
    """
    if not records:
        return "No data available."

    df = pd.DataFrame(records)
    df['date'] = pd.to_datetime(df['Arrival_Date'], format='%d/%m/%Y')
    df = df.sort_values(by='date')
    
    price_cols = ['Min_Price', 'Max_Price', 'Modal_Price']
    for col in price_cols:
        df[col] = pd.to_numeric(df[col], errors='coerce')

    df = df.dropna(subset=price_cols)
    
    if df.empty:
        return "Price data in the records was not in a usable format."

    summary = "Date,Min_Price,Max_Price,Modal_Price\n"
    for _, row in df.iterrows():
        summary += f"{row['date'].strftime('%Y-%m-%d')},{row['Min_Price']},{row['Max_Price']},{row['Modal_Price']}\n"
        
    return summary

async def get_market_trend_analysis(state: str, commodity: str) -> str:
    """
    Main tool function to get market trend analysis.
    Falls back to older data if no recent data is found.
    """
    records = await fetch_price_history(state, commodity, days=30)
    data_age_warning = ""

    if not records:
        logger.info(f"No data in last 30 days for {commodity} in {state}. Fetching latest available data.")
        records = await fetch_latest_available_records(state, commodity)
        if records:
            latest_date_str = records[0].get('Arrival_Date')
            data_age_warning = f"⚠️ **Warning**: No data from last 30 days. Showing latest available trend from around {latest_date_str}."

    if not records:
        return (
            f"**Market Analysis: {commodity.title()} in {state.title()}**\n"
            f"----------------------------------\n"
            f"❌ **No Data Found**\n"
            f"Could not find any market data for this commodity in the selected state."
        )

    data_summary = process_data_for_analysis(records)
    
    if "No data" in data_summary or "not in a usable format" in data_summary:
        return data_summary

    try:
        df = pd.read_csv(io.StringIO(data_summary))
        if df.empty or len(df) < 2:
            return "Not enough data points to analyze the trend."

        start_price = df['Modal_Price'].iloc[0]
        end_price = df['Modal_Price'].iloc[-1]
        
        trend = "stable"
        if end_price > start_price * 1.05:
            trend = "upward"
        elif end_price < start_price * 0.95:
            trend = "downward"

        analysis = (
            f"**Market Trend for {commodity.title()} in {state.title()}**\n"
            f"----------------------------------\n"
            f"📈 **Trend**: {trend.title()}\n"
            f"📉 **Start Price**: ₹{start_price:.2f}\n"
            f"💹 **Latest Price**: ₹{end_price:.2f}\n"
            f"----------------------------------"
        )
        if data_age_warning:
            analysis = f"{data_age_warning}\n\n{analysis}"
        
    except Exception as e:
        logger.error(f"Error during trend analysis: {e}")
        analysis = "Could not analyze the market trend due to an error."

    return analysis

if __name__ == '__main__':
    asyncio.run(get_market_trend_analysis("Maharashtra", "Onion"))
