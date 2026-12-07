"use client";

import { useState } from "react";

export interface ApprovalQuestion {
  prompt: string;
  options: readonly string[];
}

export function ApprovalCard({
  questions,
  onComplete,
  allowCustom = true,
}: {
  questions: readonly ApprovalQuestion[];
  allowCustom?: boolean;
  onComplete?: (answers: Record<number, string>) => void;
}) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [custom, setCustom] = useState("");
  const current = questions[step];

  if (!current) return null;

  function answer(value: string) {
    const next = { ...answers, [step]: value };
    setAnswers(next);
    setCustom("");
    setStep(step + 1);
    if (step + 1 === questions.length) onComplete?.(next);
  }

  return (
    <div className="bevel-surface rounded-xl p-4">
      <p className="text-xs font-medium">{current.prompt}</p>
      <div className="mt-3 space-y-2">
        {current.options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => answer(opt)}
            className="bevel-btn block w-full rounded-lg px-3 py-2 text-left text-xs"
          >
            {opt}
          </button>
        ))}
      </div>
      {allowCustom && (
        <form className="mt-2 flex gap-2" onSubmit={(event) => { event.preventDefault(); if (custom.trim()) answer(custom.trim()); }}>
          <input aria-label="Custom answer" value={custom} onChange={(event) => setCustom(event.target.value)} />
          <button disabled={!custom.trim()}>Submit answer</button>
        </form>
      )}
    </div>
  );
}

export { ApprovalCardDemo } from "@/components/showcase/ai-native-demos";
