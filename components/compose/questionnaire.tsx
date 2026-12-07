"use client";

import { useState } from "react";
import { RadioGroup } from "@/components/compose/radio-group";
import { Radio as RadioPart } from "@ui-sdk/react/radio";
import { cn } from "@/lib/utils";

/**
 * ComposeUI Questionnaire: step-through question card built on RadioGroup
 * with keyboard navigation and progress readout.
 */

export interface QuestionnaireStep {
  id: string;
  prompt: string;
  options: readonly string[];
}

export interface QuestionnaireProps {
  steps: readonly QuestionnaireStep[];
  defaultAnswers?: Record<string, string>;
  onSubmit?: (answers: Record<string, string>) => void;
  className?: string;
}

function Questionnaire({
  steps,
  defaultAnswers = {},
  onSubmit,
  className,
}: QuestionnaireProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = { ...defaultAnswers };
    for (const s of steps) {
      if (!initial[s.id] && s.options[0]) initial[s.id] = s.options[0];
    }
    return initial;
  });
  const [submitted, setSubmitted] = useState(false);

  const current = steps[stepIndex] ?? steps[0];
  if (!current) return null;

  const isLast = stepIndex >= steps.length - 1;
  const choice = answers[current.id] ?? current.options[0] ?? "";

  function selectOption(value: string) {
    setAnswers((prev) => ({ ...prev, [current.id]: value }));
    setSubmitted(false);
  }

  function handlePrimary() {
    if (!isLast) {
      setStepIndex((i) => Math.min(steps.length - 1, i + 1));
      return;
    }
    setSubmitted(true);
    onSubmit?.(answers);
  }

  return (
    <div
      data-slot="questionnaire"
      className={cn("bevel-frame-outer w-full rounded-[12px] p-1", className)}
    >
      <div className="bevel-frame-inner rounded-[8px] p-3 text-left">
        <p className="m-0 text-xs font-semibold text-zinc-950 dark:text-zinc-50">
          {current.prompt}
        </p>

        <RadioGroup
          value={choice}
          onValueChange={(val) => {
            if (typeof val === "string") selectOption(val);
          }}
          className="mt-2 gap-1"
        >
          {current.options.map((opt) => (
            <RadioPart
              key={opt}
              value={opt}
              className={(state) =>
                cn(
                  "flex w-full cursor-pointer items-center justify-between rounded-[7px] px-2.5 py-1 text-left text-[11px] outline-none transition-all duration-150 focus-visible:ring-2 focus-visible:ring-zinc-900/20 motion-reduce:transition-none dark:focus-visible:ring-white/25",
                  state.checked ? "bevel-btn-primary" : "bevel-btn text-zinc-700 dark:text-zinc-200"
                )
              }
            >
              <span>{opt}</span>
              {choice === opt && (
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3 w-3 shrink-0">
                  <path
                    d="m3.5 8.5 3 3 6-7"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </RadioPart>
          ))}
        </RadioGroup>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <span
            key={`${stepIndex}-${String(submitted)}`}
            className={cn(
              "micro-pop inline-flex items-center gap-1 font-mono text-[10px] motion-reduce:animate-none",
              submitted ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-500"
            )}
          >
            {submitted && (
              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-2.5 w-2.5">
                <path
                  d="m3.5 8.5 3 3 6-7"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
            <span>{submitted ? "Saved" : `${stepIndex + 1} of ${steps.length}`}</span>
          </span>

          <div className="flex items-center gap-1.5">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="bevel-btn cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-medium"
              >
                Back
              </button>
            )}
            <button
              type="button"
              onClick={handlePrimary}
              className="bevel-btn cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-medium"
            >
              {isLast ? "Submit" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export { Questionnaire };
