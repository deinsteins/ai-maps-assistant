from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.schemas.place_schema import PromptRequest
from app.services.llm_service import extract_location_query
from app.services.maps_service import search_places
from app.utils.map_formatter import format_place
from app.core.config import settings


app = FastAPI(
    title="AI Maps Assistant"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def health():
    return {"status": "running"}


@app.post("/assistant")
def assistant(request: PromptRequest):
    prompt = request.prompt
    parsed = extract_location_query(prompt)
    query = parsed.get("query")
    location = parsed.get("location")
    places_data = search_places(query, location)
    results = []
    for place in places_data["results"][:settings.MAX_RESULTS]:
        results.append(format_place(place))
    return {
        "query": query,
        "location": location,
        "places": results
    }
