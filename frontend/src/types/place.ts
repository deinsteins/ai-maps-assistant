export interface Place {
  name: string
  address: string
  map_embed: string
  direction: string
}

export interface AssistantResponse {
  query: string
  location: string
  places: Place[]
}