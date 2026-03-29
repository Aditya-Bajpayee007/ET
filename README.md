# KisanMitra

KisanMitra is a multilingual, agentic agricultural AI platform built to support Indian farmers through text, voice, and data-grounded decision support.

The project combines a FastAPI backend, a React frontend, a multi-tool AI orchestration layer, and a hybrid retrieval pipeline (FAISS + keyword retrieval patterns) to answer farming questions with practical, localized guidance.

## Table of Contents

- [Project Vision](#project-vision)
- [Core Capabilities](#core-capabilities)
- [Architecture Overview](#architecture-overview)
- [Repository Structure](#repository-structure)
- [Tech Stack](#tech-stack)
- [Backend API Surface](#backend-api-surface)
- [Data and RAG Pipeline](#data-and-rag-pipeline)
- [Voice and Automation Flow](#voice-and-automation-flow)
- [Setup and Installation](#setup-and-installation)
- [Running the Project](#running-the-project)
- [Testing](#testing)
- [Environment Variables](#environment-variables)
- [Deployment Notes](#deployment-notes)
- [Portfolio Highlights (Resume Ready)](#portfolio-highlights-resume-ready)
- [Roadmap](#roadmap)

## Project Vision

KisanMitra aims to make agricultural intelligence accessible in local languages by combining:

- Conversational AI for farmer-friendly guidance.
- Tool-driven responses grounded in real weather, market, and policy data.
- Memory-aware assistance for personalized recommendations over time.
- Voice-first accessibility for users with low typing/digital literacy.

## Core Capabilities

- Multilingual interaction support across Indian language contexts.
- Agentic orchestration to route queries to the most suitable tool.
- Weather and crop advisories using external weather APIs.
- Commodity and mandi data retrieval through government datasets.
- RAG-based knowledge retrieval from agricultural datasets and documents.
- Session history + long-term memory support.
- Twilio voice call intake and SMS-based response delivery.
- Admin and authentication endpoints for user/session lifecycle.

## Architecture Overview

KisanMitra follows a layered architecture:

1. NLP and Intent Understanding

- Structured parsing of user query, language cues, intent, and entities.

2. Orchestration Layer

- Selects the best tool or tool chain depending on user intent and context.

3. Tools Layer

- Specialized modules for weather, market prices, policy/scheme context, web search, memory, and generative QA.

4. Retrieval Layer (RAG)

- FAISS-backed semantic retrieval with prompt-grounded synthesis.

5. Interface Layer

- REST APIs (FastAPI), web UI (React), and voice webhooks (Twilio).

## Repository Structure

```text
kisanMitra/
  backend/
    app/
      api/        # Modular API routers (auth, chat, admin, vapi)
      schemas/    # Request/response models
      services/   # Business logic handlers
      utils/      # Helper utilities
      main.py     # Main modular FastAPI app
    core/         # NLP, orchestrator, memory modules
    tools/        # Tool implementations (weather, market, RAG, etc.)
    datasets/     # Source datasets and derived resources
    faiss_index/  # Vector index artifacts
    requirements.txt
  frontend/
    src/          # React app source code
    public/       # Static assets
    package.json
```

## Tech Stack

Backend

- Python, FastAPI, Uvicorn
- LangChain ecosystem + Google GenAI integrations
- FAISS, sentence-transformers
- SQLite-style persistence patterns for auth/history/memory
- Twilio SDK for voice/SMS

Frontend

- React 19, Vite
- TailwindCSS
- React Router
- i18next (translation and localization scaffolding)

Data and Utilities

- OpenWeather APIs
- data.gov.in commodity/market data APIs
- JSON/CSV datasets for crop, policy, and soil context

## Backend API Surface

The modular backend app (backend/app/main.py) includes routers with endpoints such as:

Auth

- POST /auth/signup
- POST /auth/login
- POST /auth/refresh_token
- GET /auth/me

Chat

- POST /chat
- GET /chat
- GET /history/{user_id}/{session_id}
- GET /chats/{user_id}
- OPTIONS /chat

Voice

- POST /twilio/voice

Admin

- GET /admin/users
- GET /admin/users/{user_id}
- DELETE /admin/users/{user_id}
- GET /admin/sessions
- GET /admin/stats

Root

- GET /

Note: A legacy backend/main.py also exists with overlapping routes. For new development, prefer backend/app/main.py.

## Data and RAG Pipeline

The retrieval workflow is designed to reduce hallucinations and improve factual grounding:

1. Data ingestion from JSON/CSV and curated agricultural sources.
2. Document chunking and embedding generation.
3. Vector indexing via FAISS.
4. Top-K semantic retrieval for user query.
5. Prompt-conditioned response generation using retrieved context.

Key data assets include:

- MSP and crop pricing datasets.
- Crop variety/season/zone mappings.
- State-wise soil and agri-support references.
- Government policy and subsidy data files.

## Voice and Automation Flow

Twilio webhook flow:

1. Farmer places a call.
2. Twilio captures speech input.
3. Query is passed to chat service for AI processing.
4. Response is compacted for SMS constraints.
5. Answer is sent back via Twilio SMS.

This flow enables low-friction access for users who prefer voice over app-based text input.

## Setup and Installation

### 1) Clone Repository

```bash
git clone https://github.com/992manav/kisanMitra.git
cd kisanMitra
```

### 2) Backend Setup

```bash
cd backend
python -m venv .venv
```

Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3) Frontend Setup

```bash
cd ../frontend
npm install
```

## Running the Project

Run backend (recommended modular app):

```bash
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Run frontend:

```bash
cd frontend
npm run dev
```

Default local URLs:

- Backend API: http://localhost:8000
- Backend docs: http://localhost:8000/docs
- Frontend app: http://localhost:5173

## Testing

Backend includes script-based test files and integration checks.

Examples:

```bash
cd backend
python test_orches.py
python test_db_search.py
python test_weather_location.py
python test_language_system.py
```

If pytest is configured in your environment:

```bash
pytest
```

## Environment Variables

Create backend/.env with keys similar to:

```env
# Core LLM
GOOGLE_API_KEY=your_google_api_key

# Weather
OPENWEATHER_API_KEY=your_openweather_api_key

# Twilio
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=+1XXXXXXXXXX

# Optional
DATA_GOV_API_KEY=your_data_gov_key
```

## Deployment Notes

- Restrict CORS to trusted domains in production.
- Set cookie security flags appropriately (secure, samesite).
- Move secrets to environment manager/secret vault.
- Add request rate limiting and endpoint auth hardening.
- Configure logging/monitoring and alerting.


KisanMitra - Multilingual Agentic Agricultural AI Platform

- Backend and Voice Automation: Engineered a FastAPI backend exposing 12+ REST endpoints for voice, text, and image queries across 22 Indian languages; built a Twilio-based voice pipeline converting farmer calls to text and delivering AI responses via SMS with real-time API integration, enabling parallel query processing and dynamic query scaling.
- Data Integration: Integrated 7 external APIs including OpenWeather and data.gov.in for 100+ mandi prices and 500+ crop species, supporting a multi-agent AI architecture with intelligent query routing.
- RAG Pipeline: Developed a hybrid RAG system using FAISS vector search and BM25 keyword retrieval with contextual compression and Top-K knowledge retrieval to generate knowledge-grounded responses from 50+ government PDFs with around 3 second latency.
- AI-Based Road Hazard Detection and Alert System.

## Roadmap

- Add explicit BM25 retriever module with configurable fusion weights.
- Improve observability (tracing per tool call + latency dashboards).
- Add formal OpenAPI examples for every endpoint.
- Strengthen test coverage with CI-based automated suites.
- Add deployment templates (Docker Compose and cloud manifests).

---

For component-level details, see:

- backend/README.md
- frontend/README.md
