# config/prompt_loader.py
import os

def load_prompt(file_name: str) -> str:
    """
    Loads a prompt from the specified file in the 'prompts' directory.
    """
    # Construct the full path to the file
    # The '..' moves up one directory from 'config' to the project root
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    file_path = os.path.join(base_dir, 'prompts', file_name)
    
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        print(f"Error: Prompt file not found at {file_path}")
        return "" # Return an empty string or raise an exception
    except Exception as e:
        print(f"An error occurred while loading the prompt: {e}")
        return ""

# Load the prompts into constants so they are easily accessible
NLP_MASTER_PROMPT = load_prompt("nlp_master_prompt.txt")
ORCHESTRATOR_TOOL_SELECTION_PROMPT = load_prompt("orchestrator_tool_selection_prompt.txt")
