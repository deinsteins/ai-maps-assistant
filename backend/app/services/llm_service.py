import requests
import json
from app.core.config import settings


def extract_location_query(prompt: str):

    system_prompt = f"""
Extract the place type and location from the user message.

User message:
{prompt}

Return JSON format:

{{
 "query":"",
 "location":""
}}
"""

    response = requests.post(
        f"{settings.OLLAMA_URL}/api/generate",
        json={
            "model": "llama3",
            "prompt": system_prompt,
            "stream": False
        }
    )

    data = response.json()

    text = data["response"]

    try:
        parsed = json.loads(text)
    except:
        parsed = {"query": prompt, "location": ""}

    return parsed