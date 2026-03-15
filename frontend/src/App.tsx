import { startTransition, useState } from "react";
import "./App.css";
import ChatMessage from "./components/ChatMessage";
import PromptInput from "./components/PromptInput";
import { askAssistant } from "./services/api";
import type { Place } from "./types/place";

interface Message {
  role: "user" | "assistant";
  content: string;
  places?: Place[];
}

const STARTER_PROMPTS = [
  "Best coffee shops in South Jakarta",
  "Family-friendly parks near Bandung",
  "Late night food around Central Jakarta",
];

function buildAssistantMessage(prompt: string, places: Place[]) {
  if (!places.length) {
    return `I could not find a strong match for "${prompt}". Try adding a city or a more specific category.`;
  }

  if (places.length === 1) {
    return `I found one place worth checking for "${prompt}".`;
  }

  return `I found ${places.length} places for "${prompt}". Compare the map previews and open directions from the cards below.`;
}

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendPrompt = async (prompt: string) => {
    const nextPrompt = prompt.trim();

    if (!nextPrompt || isLoading) {
      return;
    }

    const userMessage: Message = {
      role: "user",
      content: nextPrompt,
    };

    setError(null);
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const data = await askAssistant(nextPrompt);

      const aiMessage: Message = {
        role: "assistant",
        content: buildAssistantMessage(nextPrompt, data.places),
        places: data.places,
      };

      startTransition(() => {
        setMessages((prev) => [...prev, aiMessage]);
      });
    } catch (err) {
      console.error(err);
      setError(
        "The assistant could not reach the backend. Check that the API server is running on port 8000.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="app-shell">
      <section className="hero-panel">
        <div className="hero-panel__eyebrow">Place Search AI</div>
        <div className="hero-panel__content">
          <div>
            <h1>Find places with context</h1>
            <p className="hero-panel__lede">
              Describe what you need in plain language and get a curated set of
              map-ready results with directions.
            </p>
          </div>

          <div className="hero-panel__stats">
            <div className="stat-card">
              <span className="stat-card__value">{messages.length}</span>
              <span className="stat-card__label">Messages</span>
            </div>
            <div className="stat-card">
              <span className="stat-card__value">
                {messages.reduce(
                  (count, message) => count + (message.places?.length ?? 0),
                  0,
                )}
              </span>
              <span className="stat-card__label">Places surfaced</span>
            </div>
          </div>
        </div>

        <div className="hero-panel__prompts">
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              className="prompt-chip"
              onClick={() => void sendPrompt(prompt)}
              disabled={isLoading}
            >
              {prompt}
            </button>
          ))}
        </div>
      </section>

      <section className="workspace">
        <div className="conversation-panel">
          <div className="conversation-panel__header">
            <div>
              <p className="conversation-panel__label">Live session</p>
              <h2>Search conversation</h2>
            </div>
            <span
              className={`status-pill${isLoading ? " status-pill--busy" : ""}`}
            >
              {isLoading ? "Searching..." : "Ready"}
            </span>
          </div>

          <div className="message-stream">
            {messages.length === 0 ? (
              <div className="empty-state">
                <p className="empty-state__title">
                  Start with a place, mood, or need.
                </p>
                <p className="empty-state__body">
                  Try: rooftop cafes with views, affordable brunch, coworking
                  spots, family parks, or museums near a district.
                </p>
              </div>
            ) : (
              messages.map((msg, index) => <ChatMessage key={index} {...msg} />)
            )}

            {isLoading ? (
              <div className="loading-card" aria-live="polite">
                <span className="loading-card__dot" />
                <span className="loading-card__dot" />
                <span className="loading-card__dot" />
                <p>Looking up relevant places and map previews.</p>
              </div>
            ) : null}
          </div>

          {error ? <div className="error-banner">{error}</div> : null}

          <PromptInput onSend={sendPrompt} disabled={isLoading} />
        </div>

        <aside className="insight-panel">
          <div className="insight-card">
            <p className="insight-card__eyebrow">How to ask better</p>
            <h3>Give the assistant usable search intent.</h3>
            <ul className="insight-list">
              <li>Name a city, district, or landmark.</li>
              <li>Add constraints like budget, vibe, or opening hour.</li>
              <li>Ask for a category: cafes, parks, museums, or clinics.</li>
            </ul>
          </div>

          <div className="insight-card insight-card--contrast">
            <p className="insight-card__eyebrow">Result quality</p>
            <h3>Map cards include direct navigation.</h3>
            <p>
              Each response can show embedded map previews plus a directions
              link, so users can move from discovery to action immediately.
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}

export default App;
