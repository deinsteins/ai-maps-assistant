import os
from dotenv import load_dotenv

load_dotenv()

class Settings:

    GOOGLE_MAPS_API_KEY = os.getenv("GOOGLE_MAPS_API_KEY")
    OLLAMA_URL = os.getenv("OLLAMA_URL")
    MAX_RESULTS = int(os.getenv("MAX_RESULTS", 5))

settings = Settings()