from pydantic import BaseModel


class PromptRequest(BaseModel):
    prompt: str


class PlaceResponse(BaseModel):
    name: str
    address: str
    map_embed: str
    direction: str