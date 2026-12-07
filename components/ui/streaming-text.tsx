"use client";

import { useState } from "react";

export function StreamingText({
  text,
  sourceDomain,
  tokenIntervalMs = 45,
}: {
  text: string;
  tokenIntervalMs?: number;
  sourceDomain?: string;
}) {
  const words = text.split(" ");
  const [copyStatus, setCopyStatus] = useState("Copy");
  return (
    <div className="space-y-3">
      <p className="text-[13px] leading-relaxed">
        {words.map((word, i) => (
          <span key={i} className="ai-token-in inline" style={{ animationDelay: `${i * Math.max(0, tokenIntervalMs)}ms` }}>
            {word}{" "}
          </span>
        ))}
        {sourceDomain && (
          <span className="bevel-pill ml-1 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[11px]">
            {sourceDomain}
          </span>
        )}
      </p>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setCopyStatus("Copied");
          } catch {
            setCopyStatus("Copy failed");
          }
        }}
        className="bevel-btn rounded-md px-2 py-1 text-[11px]"
      >
        {copyStatus}
      </button>
    </div>
  );
}

export { StreamingTextDemo } from "@/components/showcase/ai-native-demos";
