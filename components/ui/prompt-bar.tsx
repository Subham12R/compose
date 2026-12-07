"use client";

import { useState } from "react";

export interface SourceConnector {
  id: string;
  label: string;
}

export interface PromptBarProps {
  model?: string;
  onModelChange?: (id: string) => void;
  shape?: "rounded" | "pill";
  placeholder?: string;
  sources?: readonly SourceConnector[];
  onSubmit?: (prompt: string, sources: string[]) => void;
}

const DEFAULT_SOURCES = [
  { id: "files", label: "Files" },
  { id: "web", label: "Web search" },
];

export function PromptBar({
  model,
  onModelChange,
  shape = "rounded",
  placeholder = "Write a message…",
  sources = DEFAULT_SOURCES,
  onSubmit,
}: PromptBarProps) {
  const [value, setValue] = useState("");
  const [localModel, setLocalModel] = useState("compose-pro");
  const [open, setOpen] = useState(false);
  const [attached, setAttached] = useState<string[]>([]);
  const selectedModel = model ?? localModel;
  const models = new Set(["compose-1", "compose-pro", "compose-fast", selectedModel]);

  return (
    <form
      className={`bevel-frame-outer p-2 ${shape === "pill" ? "rounded-full px-4" : "rounded-xl"}`}
      onSubmit={(event) => {
        event.preventDefault();
        if (!value.trim() || !onSubmit) return;
        onSubmit(value.trim(), attached.filter((id) => sources.some((source) => source.id === id)));
        setValue("");
        setAttached([]);
        setOpen(false);
      }}
    >
      <input
        aria-label="Prompt"
        className="w-full bg-transparent p-2 text-sm"
        placeholder={placeholder}
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          if (event.target.value.endsWith("@")) setOpen(true);
        }}
      />
      <div className="flex items-center gap-2 text-xs">
        <button type="button" className="bevel-btn rounded-full px-2 py-1" aria-expanded={open} onClick={() => setOpen(!open)}>
          Sources ({attached.length})
        </button>
        <select aria-label="Model" value={selectedModel} onChange={(event) => {
          setLocalModel(event.target.value);
          onModelChange?.(event.target.value);
        }}>
          {[...models].map((id) => <option key={id}>{id}</option>)}
        </select>
        <button disabled={!value.trim() || !onSubmit} className="bevel-btn-primary ml-auto rounded-full px-3 py-1">Send</button>
      </div>
      {open && <fieldset className="mt-2 space-y-1">
        <legend className="sr-only">Attached sources</legend>
        {sources.map(({ id, label }) => <label key={id} className="flex items-center gap-2 px-2 text-xs">
          <input type="checkbox" checked={attached.includes(id)} onChange={(event) => {
            setAttached(event.target.checked ? [...attached, id] : attached.filter((item) => item !== id));
          }} />
          {label}
        </label>)}
      </fieldset>}
    </form>
  );
}

export { PromptBarDemo } from "@/components/showcase/ai-native-demos";
