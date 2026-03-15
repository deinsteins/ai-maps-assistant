# AI Maps Assistant

AI Maps Assistant is a small full-stack app that turns natural-language place requests into Google Maps results with embedded previews and direct directions links.

Example prompt:

```text
Best coffee shops in South Jakarta
```

The app uses:

- React + Vite for the frontend
- FastAPI for the backend
- Ollama to extract structured search intent from the prompt
- Google Places Text Search to fetch location results

## Features

- Natural-language place search
- LLM-assisted parsing of `query` and `location`
- Google Maps result cards
- Embedded map previews
- Directions links for each place
- Simple Docker Compose setup for frontend & backend services

## Project Structure

```text
ai-maps-assistant/
|- backend/
|- frontend/
|- docs/
|- docker-compose.yml
`- README.md
```

More detailed architecture notes are available in `docs/architecture.md`.

## Tech Stack

### Frontend

- React 19
- TypeScript
- Vite

### Backend

- FastAPI
- Pydantic
- Requests

### External Services

- Ollama
- Google Places API
- Open WebUI (optional)

## Prerequisites

Install these before running the project:

- Docker Desktop
- A Google Maps API key with Places API access

For local frontend development outside Docker, also install:

- Node.js 20+
- npm

## Environment Variables

### Backend

Create `backend/.env` with:

```env
GOOGLE_MAPS_API_KEY=your_google_maps_api_key
OLLAMA_URL=http://ollama:11434
MAX_RESULTS=5
```

### Frontend

Create `frontend/.env` with:

```env
VITE_API_URL=http://localhost:8000
```

## Running the Project

### Option 1: Run the full stack with Docker Compose

Run all services:

```bash
docker compose up --build
```

This starts:

- Frontend on `http://localhost:5173`
- FastAPI backend on `http://localhost:8000`
- Ollama on `http://localhost:11434`
- Open WebUI on `http://localhost:3000`

### Option 2: Run the frontend locally and keep backend services in Docker

Start the backend-side services:

```bash
docker compose up --build backend ollama open-webui
```

Then run the frontend separately:

```bash
cd frontend
npm install
npm run dev
```

Frontend dev server:

- `http://localhost:5173`

### Option 3: Frontend production build only

```bash
cd frontend
npm run build
```

## API

### Health Check

`GET /`

Response:

```json
{
  "status": "running"
}
```

### Assistant Search

`POST /assistant`

Request:

```json
{
  "prompt": "Best coffee shops in South Jakarta"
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

## How It Works

1. The user submits a place request from the frontend.
2. The frontend sends the prompt to `POST /assistant`.
3. The backend sends the prompt to Ollama to extract:

```json
{
  "query": "",
  "location": ""
}
```

4. The backend calls Google Places Text Search using the extracted values.
5. The backend formats the results into frontend-ready map cards.
6. The frontend renders the results with embedded maps and directions links.

## Development Notes

- The backend allows CORS from `http://localhost:5173` and `http://127.0.0.1:5173`.
- The backend Docker image must include the `backend/app` source directory to run `uvicorn app.main:app`.
- The frontend Docker container runs the Vite dev server with `--host` so it is reachable from the host machine.
- The frontend expects the backend at `VITE_API_URL`.

## Common Issues

### CORS error from `localhost:5173`

Make sure:

- the backend is running on port `8000`
- `VITE_API_URL` points to `http://localhost:8000`
- the frontend is being served from `http://localhost:5173`
- if you changed the frontend port or host, update backend CORS settings too

### `ModuleNotFoundError: No module named 'app'`

Rebuild the backend image after Dockerfile changes:

```bash
docker compose up --build backend
```

### Backend cannot reach Ollama

Make sure the `ollama` container is running and `OLLAMA_URL` is set to:

```env
OLLAMA_URL=http://ollama:11434
```

### No results or weak results

This project currently depends on:

- Ollama returning usable JSON
- a valid Google Maps API key
- a prompt with enough location context

## Future Improvements

- Better validation of LLM output
- Stronger backend error handling
- Automated tests
- Caching for repeated searches
- Improved secret management

## Documentation

- Architecture: `docs/architecture.md`
