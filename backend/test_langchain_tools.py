import sys
import os
import asyncio
from dotenv import load_dotenv

# Add the project root to the Python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '.')))

from tools.langchain_tools import ToolBelt

async def test_toolbelt():
    """
    Tests the ToolBelt functionality, including the web_search tool and its fallback to generative_qa.
    """
    print("Testing the ToolBelt...")
    
    # Initialize ToolBelt
    tool_belt = ToolBelt(user_id="test_user")
    
    # Get all tools
    tools = tool_belt.get_tools()
    
    # Find the web_search tool
    web_search_tool = next((tool for tool in tools if tool.name == "Web_Search"), None)
    
    if not web_search_tool:
        print("Web_Search tool not found in ToolBelt.")
        return
        
    # Test with a sample query
    sample_query = "latest agricultural technology trends"
    print(f"Testing with query: '{sample_query}'")
    
    # Run the tool's function
    results = web_search_tool.func(sample_query)
    
    # Print the results
    print("Results from ToolBelt's Web_Search tool:")
    print(results)

if __name__ == "__main__":
    load_dotenv()
    # Since the tool may use asyncio, we run the test in an async context
    asyncio.run(test_toolbelt())
