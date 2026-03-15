import requests
from app.core.config import settings


def search_places(query: str, location: str):

    url = "https://maps.googleapis.com/maps/api/place/textsearch/json"

    params = {
        "query": f"{query} in {location}",
        "key": settings.GOOGLE_MAPS_API_KEY
    }

    response = requests.get(url, params=params)

    return response.json()