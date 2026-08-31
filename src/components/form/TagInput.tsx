import { useState } from "react";
import { Input } from "../ui/Input";

type Props = {
  value: string[];
  onChange: (value: string[]) => void;
  suggestions?: string[];
  placeholder?: string;
};

export function TagInput({ value, onChange, suggestions = [], placeholder }: Props) {
  const [draft, setDraft] = useState("");

  function add(tag: string) {
    const next = tag.trim().toLowerCase();
    if (!next || value.includes(next)) return;
    onChange([...value, next]);
    setDraft("");
  }

  return (
    <div className="space-y-2">
      <Input
        value={draft}
        placeholder={placeholder}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            add(draft);
          }
        }}
      />
      <div className="flex flex-wrap gap-2">
        {value.map((tag) => (
          <button
            key={tag}
            type="button"
            className="rounded-full bg-ink-900 px-3 py-1 text-xs text-sand-50"
            onClick={() => onChange(value.filter((item) => item !== tag))}
          >
            {tag} ×
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {suggestions
          .filter((item) => !value.includes(item))
          .map((item) => (
            <button
              key={item}
              type="button"
              className="rounded-full bg-sand-100 px-3 py-1 text-xs text-ink-700 hover:bg-sand-200"
              onClick={() => add(item)}
            >
              {item}
            </button>
          ))}
      </div>
    </div>
  );
}
