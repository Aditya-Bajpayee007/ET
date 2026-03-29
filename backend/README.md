# KisanMitra AI Chatbot

## Overview

KisanMitra is an intelligent, multilingual AI assistant designed for Indian farmers. It uses a sophisticated, multi-layered architecture powered by Google's Gemini Pro to understand user queries, manage conversation context, and provide accurate answers through a dynamic tool-selection system.

The chatbot features a powerful dual-memory system:

1.  **Short-Term Memory**: Remembers the context of the current conversation to understand follow-up questions.
2.  **Long-Term Memory**: Saves user-specific facts and preferences (like location or soil type) to a database for personalized responses across different sessions.

---

## Architecture

The chatbot operates on a three-layer architecture: NLP, Orchestration, and Tools.

### 1. NLP Layer (`core/nlp_processor.py`)

This is the first layer that processes the user's raw query.

- **Function**: It analyzes the user's text to understand the language, extract the primary **intent** (e.g., `GET_WEATHER_FORECAST`), and identify key **entities** (e.g., `location: "Delhi"`).
- **Context-Aware**: This layer uses the **short-term conversation history** to correctly interpret follow-up questions. For example, if the user first asks "What is the weather in Mumbai?" and then says "what about for Delhi?", the NLP layer will correctly identify the intent as `GET_WEATHER_FORECAST` for the second query.
- **Prompt**: The logic is guided by the prompt in `prompts/nlp_master_prompt.txt`.

### 2. Orchestrator Layer (`core/orchestrator.py`)

This is the central "brain" of the chatbot.

- **Function**: It takes the structured output from the NLP layer, along with both short-term and long-term memory, to make an intelligent decision about which tool to use.
- **Dual-Memory System**:
  - It uses the **short-term memory** (`conversation_history`) to understand the immediate context of the chat.
  - It uses the **long-term memory** (`relevant_preferences` retrieved from the database) to fill in missing information. For example, if the user asks "what is the weather like?" without specifying a city, the orchestrator will check if a default location has been saved in the long-term memory.
- **Prompt**: Its decision-making is guided by the prompt in `prompts/orchestrator_tool_selection_prompt.txt`.

### 3. Tools (`tools/` directory)

These are specialized modules that perform specific actions. The orchestrator decides which one to call.

- `weather_api.py`: Fetches real-time weather data from the OpenWeatherMap API.
- `db_search.py`: Searches an internal database for solutions to crop-related problems.
- `generative_qa.py`: Uses the Gemini API to answer general, open-ended questions.
- `memory_manager.py`: Handles the saving and retrieving of long-term user preferences.

---

## The Dual-Memory System

### Short-Term Memory (Session-Based)

- **How it works**: A simple Python list (`conversation_history`) is maintained in `main.py`. It stores the back-and-forth messages of the current conversation.
- **Purpose**: To provide immediate context for follow-up questions and maintain a natural conversational flow.
- **Lifecycle**: This memory is created when the application starts and is cleared when the session ends.

### Long-Term Memory (Persistent)

- **How it works**: The `core/memory_manager.py` module handles saving and retrieving user-specific facts. When a user asks the chatbot to "remember" something, the `Save_Memory` tool is triggered.
- **Semantic Search**: The text is converted into a numerical vector (an "embedding") using a sentence-transformer model. This embedding is stored in a SQLite database (`database/user_memory.sqlite`).
- **Purpose**: To provide a personalized experience by remembering key facts about the user across different conversations. When a new query comes in, the system searches the database for the most semantically relevant memories and provides them to the Orchestrator.
- **Lifecycle**: This memory is persistent and stays in the database until it is explicitly changed or deleted.

---

## Prerequisites

Before running KisanMitra, ensure you have the following installed:

- **Python 3.8+** (Python 3.12 recommended)
- **Git** (for cloning the repository)
- **API Keys** for external services:
  - Google Gemini API Key (required)
  - OpenWeatherMap API Key (required for weather features)

---

## Setup and Installation

### 1. Clone the Repository

```bash
git clone https://github.com/Kautilya346/KisanMirta.git
cd KisanMirta
```

### 2. Create a Virtual Environment

**On Windows (PowerShell):**
```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

**On Windows (Command Prompt):**
```cmd
python -m venv venv
venv\Scripts\activate
```

**On macOS/Linux:**
```bash
python -m venv venv
source venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Set Up Environment Variables

Create a `.env` file in the root directory (`KisanMirta/.env`) and add your API keys:

```env
# Required API Keys
GOOGLE_API_KEY="your_google_gemini_api_key_here"
OPENWEATHER_API_KEY="your_openweathermap_api_key_here"

# Optional Configuration
ENVIRONMENT="development"
LOG_LEVEL="INFO"
```

**How to get API Keys:**

- **Google Gemini API**: Visit [Google AI Studio](https://makersuite.google.com/app/apikey) to create your API key
- **OpenWeatherMap API**: Sign up at [OpenWeatherMap](https://openweathermap.org/api) and get your free API key

### 5. Initialize the Database

Run the database initialization script to create necessary SQLite databases:

```bash
python init_database.py
```

This will create:
- `database/user_memory.sqlite` - For user memory management
- `database/kisan_db.sqlite` - For agricultural knowledge base
- Vector embeddings for the RAG system

### 6. Load Vector Database (Optional)

If you want to populate the vector database with agricultural knowledge:

```bash
python vector_db_loader.py
```

---

## How to Run the Project

### Option 1: FastAPI Web Server (Recommended)

Start the FastAPI web server for API endpoints:

```bash
# Make sure you're in the project root directory and virtual environment is activated
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at:
- **Main API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs
- **Alternative Docs**: http://localhost:8000/redoc

### Option 2: Command Line Interface

For direct command-line interaction:

```bash
python main.py
```

This starts the interactive chatbot in terminal mode.

### Option 3: Authentication Demo

To test the authentication system:

```bash
python auth/cli_demo.py
```

---

## API Endpoints

Once the FastAPI server is running, you can access:

- **POST /chat**: Send messages to KisanMitra
- **POST /auth/login**: User authentication
- **GET /health**: Health check endpoint
- **GET /docs**: Interactive API documentation

### Example API Usage

```bash
# Health check
curl http://localhost:8000/health

# Chat with KisanMitra (after authentication)
curl -X POST "http://localhost:8000/chat" \
  -H "Content-Type: application/json" \
  -d '{"message": "What is the best time to plant wheat?", "language": "English"}'
```

---

## Testing the System

### Run Individual Tests

Test specific components:

```bash
# Test the orchestrator
python test_orches.py

# Test memory system
python test_mem.py

# Test weather functionality
python test_weather_location.py

# Test language processing
python test_language_system.py

# Test database search (RAG)
python test_db_search.py
```

### Run All Tests

```bash
# Run all test files (if you have a test runner)
python -m pytest
```

---

## Troubleshooting

### Common Issues

**1. ModuleNotFoundError: No module named 'xxx'**
```bash
# Ensure virtual environment is activated and dependencies installed
pip install -r requirements.txt
```

**2. API Key Errors**
- Verify your `.env` file exists in the root directory
- Check that API keys are valid and have sufficient quota
- Ensure no extra spaces around the API keys in `.env`

**3. Database Initialization Errors**
```bash
# Delete existing databases and reinitialize
rm database/*.sqlite
python init_database.py
```

**4. Port Already in Use (8000)**
```bash
# Use a different port
uvicorn app.main:app --reload --port 8001
```

**5. Vector Database Issues**
```bash
# Reload vector database
python vector_db_loader.py
```

### Environment-Specific Commands

**Windows PowerShell:**
```powershell
# Set execution policy if needed
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Activate environment
.\venv\Scripts\Activate.ps1

# Run server
uvicorn app.main:app --reload
```

**macOS/Linux:**
```bash
# Activate environment
source venv/bin/activate

# Run server
uvicorn app.main:app --reload
```

---

## Development Setup

For development with auto-reload:

```bash
# Install development dependencies
pip install fastapi uvicorn python-multipart

# Run with hot reload
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

---

## Project Structure Quick Reference

```
KisanMirta/
├── app/                    # FastAPI application
│   ├── main.py            # FastAPI server entry point
│   └── api/               # API routes
├── core/                  # Core AI components
│   ├── orchestrator.py    # Main orchestrator
│   ├── nlp_processor.py   # NLP processing
│   └── memory_manager.py  # Memory management
├── tools/                 # Specialized tools
│   ├── db_search.py       # RAG database search
│   ├── weather_api.py     # Weather integration
│   └── ...               # Other tools
├── database/              # SQLite databases
├── main.py               # CLI entry point
├── requirements.txt      # Python dependencies
└── .env                  # Environment variables
```

---

## Usage Examples

### Command Line Interface

```bash
# Start the CLI version
python main.py

# Example conversation:
> User: "What is the weather in Delhi?"
> KisanMitra: [Weather information for Delhi]

> User: "What crops should I plant this season?"
> KisanMitra: [Crop recommendations based on season and location]
```

### API Usage

```python
import requests

# Example API call
response = requests.post(
    "http://localhost:8000/chat",
    json={
        "message": "मेरी गेहूं की फसल में कीड़े लग गए हैं",
        "language": "Hindi",
        "user_id": "farmer123"
    },
    headers={"Content-Type": "application/json"}
)

print(response.json())
```

---

## Features

- 🌾 **Agricultural Knowledge Base**: Comprehensive crop information and farming best practices
- 🌤️ **Weather Integration**: Real-time weather data and forecasts
- 💰 **Market Prices**: Current commodity prices and market trends  
- 🐛 **Pest & Disease Detection**: AI-powered crop health diagnostics
- 🌍 **Multilingual Support**: English, Hindi, and Hinglish responses
- 🧠 **Memory System**: Remembers user preferences and conversation context
- 🔍 **RAG-based Search**: Retrieval-augmented generation for accurate responses
- 📱 **API-First Design**: RESTful APIs for easy integration

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## Support

If you encounter any issues or have questions:

1. Check the [Troubleshooting](#troubleshooting) section above
2. Review the [API documentation](http://localhost:8000/docs) when server is running
3. Open an issue on the GitHub repository
4. Contact the development team

---

## Acknowledgments

- Google Gemini API for language model capabilities
- OpenWeatherMap for weather data
- LangChain framework for agent orchestration
- FAISS for vector similarity search
- FastAPI for web framework

Built with ❤️ for Indian farmers during the Capital One Hackathon 2025.
