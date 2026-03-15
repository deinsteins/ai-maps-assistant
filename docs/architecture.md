# AI Maps Assistant Architecture

## 1. Project Summary

AI Maps Assistant is a small full-stack application that turns a natural-language prompt such as "best coffee shops in South Jakarta" into a list of Google Maps search results with embedded map previews and direct directions links.

The system has three main responsibilities:

- Collect a user prompt in the React frontend.
- Use an LLM through Ollama to extract structured search intent.
- Query Google Places Text Search and return formatted results through a FastAPI backend.

## 2. High-Level Architecture

```text
+------------------+        POST /assistant         +------------------+
| React + Vite UI  | -----------------------------> | FastAPI backend  |
| localhost:5173   |                                | localhost:8000   |
+------------------+                                +------------------+
         |                                                      |
         |                                                      |
         |                                           1. parse prompt with Ollama
         |                                           2. search Google Places
         |                                           3. format place cards
         |                                                      |
         v                                                      v
                                        +----------------+   +----------------------+
                                        | Ollama         |   | Google Places API    |
                                        | port 11434     |   | Text Search endpoint |
                                        +----------------+   +----------------------+
```

## 3. Main Components

### Frontend

Location: `frontend/`

Stack:

- React 19
- TypeScript
- Vite

Responsibilities:

- Render the search/chat-like UI.
- Send prompts to the backend using `VITE_API_URL`.
- Show assistant responses and map result cards.
- Handle loading and error states in the browser.

Relevant files:

- `frontend/src/App.tsx`: top-level application state and layout.
- `frontend/src/services/api.ts`: frontend API client for `/assistant`.
- `frontend/src/components/`: chat message, prompt input, and map card UI.

### Backend

Location: `backend/`

Stack:

- FastAPI
- Requests
- Pydantic

Responsibilities:

- Expose the HTTP API consumed by the frontend.
- Parse user prompts into structured fields (`query`, `location`) via Ollama.
- Search the Google Places Text Search API.
- Convert Google Places results into frontend-friendly cards.

Relevant files:

- `backend/app/main.py`: FastAPI app and route definitions.
- `backend/app/services/llm_service.py`: prompt extraction through Ollama.
- `backend/app/services/maps_service.py`: Google Places Text Search request.
- `backend/app/utils/map_formatter.py`: builds map embed and directions URLs.
- `backend/app/core/config.py`: environment-backed settings.

### Supporting Services

- `ollama`: local LLM runtime used by the backend.
- `open-webui`: optional UI container for interacting with Ollama directly; it is not part of the main frontend request path.

## 4. Request Flow

### User Search Flow

1. The user enters a natural-language place request in the frontend.
2. The frontend sends `POST /assistant` to the FastAPI backend.
3. The backend passes the original prompt to Ollama with an instruction to return JSON:

```json
{
  "query": "",
  "location": ""
}
```

4. The backend reads the parsed LLM output.
5. The backend calls Google Places Text Search with a combined query string:

```text
{query} in {location}
```

6. The backend formats each Google result into:

- `name`
- `address`
- `map_embed`
- `direction`

7. The frontend renders the assistant message and map cards.

### API Contract

Request:

```json
{
  "prompt": "best coffee shops in South Jakarta"
}
```

Response:

```json
{
  "query": "coffee shops",
  "location": "South Jakarta",
  "places": [
    {
      "name": "Example Place",
      "address": "Full address",
      "map_embed": "https://www.google.com/maps?q=...",
      "direction": "https://www.google.com/maps/dir/?api=1&destination=..."
    }
  ]
}
```

## 5. Backend Endpoints

### `GET /`

Simple health endpoint returning:

```json
{
  "status": "running"
}
```

### `POST /assistant`

Main application endpoint.

Input:

- `prompt: string`

Output:

- parsed search context
- formatted place results

## 6. Configuration

### Backend Environment Variables

Defined in `backend/.env`:

- `GOOGLE_MAPS_API_KEY`: Google Places API key.
- `OLLAMA_URL`: Ollama base URL used by the backend.
- `MAX_RESULTS`: maximum number of returned places.

### Frontend Environment Variables

Defined in `frontend/.env`:

- `VITE_API_URL`: backend base URL, currently expected to be `http://localhost:8000`.

## 7. Runtime and Deployment Model

### Local Frontend

The frontend is developed and served separately through Vite:

```bash
cd frontend
npm install
npm run dev
```

Default dev URL:

- `http://localhost:5173`

### Backend with Docker

The backend is containerized and launched through `docker compose`.

Services in `docker-compose.yml`:

- `backend`: FastAPI app on port `8000`
- `ollama`: model runtime on port `11434`
- `open-webui`: optional Ollama UI on port `3000`

Typical startup:

```bash
docker compose up --build
```

## 8. Directory Structure

```text
ai-maps-assistant/
|- backend/
|  |- app/
|  |  |- core/
|  |  |- schemas/
|  |  |- services/
|  |  |- utils/
|  |  `- main.py
|  |- Dockerfile
|  `- requirements.txt
|- frontend/
|  |- src/
|  |  |- components/
|  |  |- services/
|  |  |- types/
|  |  `- App.tsx
|  `- package.json
|- docs/
|  `- architecture.md
`- docker-compose.yml
```

## 9. Current Design Characteristics

### What this design does well

- Keeps the project simple and easy to trace end to end.
- Separates frontend, backend, LLM parsing, and maps lookup into clear layers.
- Returns frontend-ready data instead of exposing raw Google Places payloads.
- Uses Docker Compose to make the backend and Ollama easier to start together.

### Current limitations

- No authentication or user accounts.
- No database or persistence layer.
- No caching for repeated Google Places or Ollama requests.
- Minimal error handling around external API failures.
- LLM output parsing depends on the model returning valid JSON.
- No automated tests are present yet.
- The Google API key currently lives in a local `.env`; secrets handling is basic.

## 10. Recommended Next Improvements

### Near-term

- Add stronger validation and fallback handling for Ollama JSON output.
- Add backend error responses for upstream API failures and timeouts.
- Add `.env.example` files with non-secret placeholders.
- Add unit tests for prompt parsing, map formatting, and endpoint behavior.
- Add frontend handling for empty result sets and structured backend errors.

### Medium-term

- Introduce caching for repeated searches.
- Add logging and request tracing for backend calls to Ollama and Google Places.
- Add rate limiting and API-key protection if the backend becomes public.
- Consider structured response models for the `/assistant` endpoint.

## 11. Summary

This project is a lightweight AI-assisted place discovery app. The frontend collects natural-language queries, the backend uses Ollama to turn them into structured search intent, and Google Places supplies the actual location results. The architecture is intentionally simple, but it already has clean separation between UI, orchestration, LLM parsing, and map result formatting.
