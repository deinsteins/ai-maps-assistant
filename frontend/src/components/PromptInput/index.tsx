import { useState } from "react";

interface Props {
  onSend: (prompt: string) => void;
  disabled?: boolean;
}

export default function PromptInput({ onSend, disabled = false }: Props) {
  const [text, setText] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!text.trim() || disabled) return;

    onSend(text);
    setText("");
  };

  return (
    <form onSubmit={submit} className="composer">
      <input
        className="composer__input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Ask for cafes, parks, clinics, food, museums..."
        disabled={disabled}
      />

      <button className="composer__button" type="submit" disabled={disabled}>
        {disabled ? "Working..." : "Search"}
      </button>
    </form>
  );
}
