import type { Place } from "../../types/place";
import MapCard from "../MapCard";

interface Props {
  role: "user" | "assistant";
  content: string;
  places?: Place[];
}

export default function ChatMessage({ role, content, places }: Props) {
  return (
    <article className={`message message--${role}`}>
      <div className="message__meta">
        <span>{role === "user" ? "You" : "Assistant"}</span>
        {places?.length ? <span>{places.length} results</span> : null}
      </div>
      <div className="message__bubble">{content}</div>

      {places?.length ? (
        <div className="message__places">
          {places.map((place, index) => (
            <MapCard key={index} place={place} />
          ))}
        </div>
      ) : null}
    </article>
  );
}
