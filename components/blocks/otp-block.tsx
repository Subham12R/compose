"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

const INITIAL_DIGITS = ["4", "8", "2", "", "", ""] as const;

export function OtpBlock() {
  const [digits, setDigits] = useState<string[]>([...INITIAL_DIGITS]);
  const [verified, setVerified] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => {
      setCooldown((c) => (c <= 1 ? 0 : c - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  const code = digits.join("");
  const isComplete = code.length === 6 && digits.every((d) => d !== "");

  function handleChange(index: number, raw: string) {
    const clean = raw.replace(/\D/g, "");
    if (!clean) {
      const next = [...digits];
      next[index] = "";
      setDigits(next);
      return;
    }

    if (clean.length > 1) {
      const next = [...digits];
      for (let i = 0; i < 6 - index && i < clean.length; i++) {
        next[index + i] = clean[i];
      }
      setDigits(next);
      const focusIdx = Math.min(5, index + clean.length);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = Array.from({ length: 6 }, (_, i) => pasted[i] ?? "");
    setDigits(next);
    inputRefs.current[Math.min(5, pasted.length)]?.focus();
  }

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center rounded-[12px] border border-black/[0.08] bg-zinc-50/70 p-6 dark:border-white/[0.08] dark:bg-[#0e0e11]">
      <div className="bevel-frame-outer w-full max-w-sm rounded-[16px] p-1">
        <div className="bevel-frame-inner rounded-[12px] p-6 sm:p-7">
          {verified ? (
            <div className="ai-fade-up flex flex-col items-center py-4 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                <CheckIcon drawn className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                Identity verified
              </h3>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Code <span className="font-mono text-zinc-800 dark:text-zinc-200">{code}</span> accepted for s***@compose.dev.
              </p>
              <button
                type="button"
                onClick={() => {
                  setVerified(false);
                  setDigits([...INITIAL_DIGITS]);
                }}
                className="bevel-btn mt-5 w-full cursor-pointer rounded-[10px] py-2 text-xs font-medium text-zinc-800 dark:text-zinc-100"
              >
                Enter another code
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (isComplete) setVerified(true);
              }}
              className="flex flex-col items-center text-center"
            >
              <span className="bevel-well flex h-10 w-10 items-center justify-center rounded-[10px] text-zinc-700 dark:text-zinc-200">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  fill="none"
                  className="h-4 w-4"
                >
                  <rect
                    x="3.25"
                    y="7"
                    width="9.5"
                    height="6.75"
                    rx="1.75"
                    stroke="currentColor"
                    strokeWidth="1.35"
                  />
                  <path
                    d="M5.25 7V5.25a2.75 2.75 0 1 1 5.5 0V7"
                    stroke="currentColor"
                    strokeWidth="1.35"
                    strokeLinecap="round"
                  />
                </svg>
              </span>

              <h3 className="mt-4 text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                Enter verification code
              </h3>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                We sent a 6-digit code to{" "}
                <span className="font-medium text-zinc-800 dark:text-zinc-200">
                  s***@compose.dev
                </span>
              </p>

              {/* 6-Digit Grouped OTP Field with Dash Separator */}
              <div className="mt-6 flex items-center justify-center gap-1.5">
                {[0, 1, 2].map((i) => (
                  <input
                    key={i}
                    ref={(el) => {
                      inputRefs.current[i] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digits[i]}
                    aria-label={`Digit ${i + 1}`}
                    onChange={(e) => handleChange(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    onPaste={handlePaste}
                    className={cn(
                      "bevel-well h-11 w-10 rounded-[10px] text-center font-mono text-base font-semibold text-zinc-950 transition-shadow focus:ring-2 focus:ring-zinc-400 focus:outline-none dark:text-zinc-50",
                      digits[i] && "ring-1 ring-black/[0.12] dark:ring-white/[0.16]"
                    )}
                  />
                ))}

                <span
                  aria-hidden="true"
                  className="px-0.5 font-mono text-xs text-zinc-400 dark:text-zinc-500"
                >
                  -
                </span>

                {[3, 4, 5].map((i) => (
                  <input
                    key={i}
                    ref={(el) => {
                      inputRefs.current[i] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digits[i]}
                    aria-label={`Digit ${i + 1}`}
                    onChange={(e) => handleChange(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    onPaste={handlePaste}
                    className={cn(
                      "bevel-well h-11 w-10 rounded-[10px] text-center font-mono text-base font-semibold text-zinc-950 transition-shadow focus:ring-2 focus:ring-zinc-400 focus:outline-none dark:text-zinc-50",
                      digits[i] && "ring-1 ring-black/[0.12] dark:ring-white/[0.16]"
                    )}
                  />
                ))}
              </div>

              <button
                type="submit"
                disabled={!isComplete}
                className="bevel-btn-primary mt-6 w-full cursor-pointer rounded-[10px] py-2.5 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-45"
              >
                Verify code
              </button>

              <p className="mt-4 text-xs text-zinc-500 dark:text-zinc-400">
                Didn&apos;t receive the email?{" "}
                <button
                  type="button"
                  disabled={cooldown > 0}
                  onClick={() => setCooldown(30)}
                  className="cursor-pointer font-medium text-zinc-900 underline decoration-zinc-400 decoration-dotted underline-offset-[4px] disabled:cursor-default disabled:no-underline disabled:opacity-60 dark:text-zinc-100"
                >
                  {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend"}
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default OtpBlock;
