import type { AssistantResponse } from "../types/place"

const API_URL = import.meta.env.VITE_API_URL

export async function askAssistant(
  prompt: string
): Promise<AssistantResponse> {
  const res = await fetch(`${API_URL}/assistant`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ prompt }),
  })

  if (!res.ok) {
    throw new Error("API request failed")
  }

  return res.json()
}
