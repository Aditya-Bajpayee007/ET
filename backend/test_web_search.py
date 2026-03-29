import sys
import os
from dotenv import load_dotenv

# Add the project root to the Python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '.')))

from tools.web_search import web_search

def test_web_search_tool():
    """
    Tests the web_search tool with a sample query.
    """
    print("Testing the web_search tool...")
    
    # Define a sample query
    sample_query = "latest agricultural technology trends"
    print(f"Searching for: '{sample_query}'")
    
    # Call the web_search function
    results = web_search(sample_query)
    
    # Print the results
    if "error" in results:
        print(f"An error occurred: {results['error']}")
    elif "message" in results:
        print(results['message'])
    elif "results" in results:
        print("Search Results:")
        for i, result in enumerate(results["results"], 1):
            print(f"  {i}. Title: {result.get('title', 'N/A')}")
            print(f"     Link: {result.get('link', 'N/A')}")
    else:
        print("No results or unexpected format received.")

if __name__ == "__main__":
    # Load environment variables if needed by any sub-modules, though not directly by web_search
    load_dotenv()
    test_web_search_tool()
