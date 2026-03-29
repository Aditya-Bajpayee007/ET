# tools/web_search.py
import os
from serpapi import GoogleSearch

def web_search(query: str) -> dict:
    """
    Performs a SerpApi Google search for the given query and returns the top 5 organic results.

    Args:
        query (str): The search query.

    Returns:
        dict: A dictionary containing the search results with titles and links.
    """
    if not query:
        return {"error": "A search query must be provided."}

    try:
        # Add context for Indian farmers to the query
        search_query = f"{query} in India"
        print(f"Executing SerpApi search for: '{search_query}'")
        
        params = {
            "q": search_query,
            "api_key": os.environ["SERPAPI_API_KEY"],
        }

        search = GoogleSearch(params)
        results = search.get_dict()
        organic_results = results.get("organic_results", [])

        if not organic_results:
            return {"message": "No results found for your query."}

        # Format the results into a more structured list
        formatted_results = []
        for result in organic_results[:5]:
            formatted_results.append({
                "link": result.get("link"),
                "title": result.get("title"),
            })

        return {"results": formatted_results}

    except Exception as e:
        print(f"An error occurred during web search: {e}")
        return {"error": "An unexpected error occurred while searching the web."}
