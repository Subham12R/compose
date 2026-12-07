"use client";

import * as React from "react";
import { StarsButton } from "@/components/showcase/motion-text-dev";
import { useGitHubStars } from "@/lib/use-github-stars";
import ComposeWordmark from "./compose-wordmark";

const STORAGE_KEY = "composeui-star-prompt-dismissed";
const GITHUB_URL = "https://github.com/Subham12R/compose";
const X_URL = "https://x.com/subham12r";

type PromptState = "unmounted" | "entering" | "open" | "closing";

export default function StarPrompt() {
  const [state, setState] = React.useState<PromptState>("unmounted");
  const [settled, setSettled] = React.useState(false);
  const starCount = useGitHubStars();

  React.useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "1") return;
    } catch {
      // ignore storage restrictions
    }

    let raf1 = 0;
    let raf2 = 0;
    let settleTimer = 0;
    const timer = window.setTimeout(() => {
      setState("entering");
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setState("open");
          settleTimer = window.setTimeout(() => setSettled(true), 560);
        });
      });
    }, 1200);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(settleTimer);
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, []);

  const dismiss = () => {
    setSettled(false);
    setState("closing");
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignore
    }
    window.setTimeout(() => setState("unmounted"), 420);
  };

  if (state === "unmounted") return null;

  const isOpen = state === "open";

  return (
    <aside
      aria-label="Support ComposeUI"
      style={{
        transitionTimingFunction: isOpen
          ? "cubic-bezier(0.22, 1, 0.36, 1)"
          : "cubic-bezier(0.4, 0, 0.2, 1)",
      }}
      className={[
        "fixed bottom-5 right-5 z-50 w-[348px] max-w-[calc(100vw-2rem)] origin-bottom-right will-change-transform",
        "bevel-frame-outer rounded-[22px] p-1 backdrop-blur-xl",
        "transition-[transform,opacity,filter] duration-[560ms] motion-reduce:transition-none",
        isOpen
          ? "translate-y-0 scale-100 opacity-100 blur-0"
          : "pointer-events-none translate-y-4 scale-[0.94] opacity-0 blur-[4px]",
      ].join(" ")}
    >
      <div className="bevel-surface relative rounded-[18px] p-4.5">
        {/* Top row: ComposeUI Wordmark + dismiss */}
        <div className="flex items-center justify-between gap-2.5">
          <ComposeWordmark
            title="ComposeUI"
            className="h-[17px] w-auto text-zinc-950 dark:text-white"
          />

          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss"
            className="bevel-btn inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-500 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
          >
            <svg
              viewBox="0 0 16 16"
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            >
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
          </button>
        </div>

        {/* GPU-smooth grid-row unfold for silky morphing without height jumps */}
        <div
          style={{
            transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className={[
            "grid transition-[grid-template-rows,opacity] duration-[520ms] motion-reduce:transition-none",
            isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
          ].join(" ")}
        >
          <div className={settled ? "overflow-visible" : "overflow-hidden"}>
            <div className="pt-3.5">
              <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-zinc-950 dark:text-zinc-50">
                Liking ComposeUI so far?
              </h2>
              <p className="mt-1 text-[13.5px] leading-[1.48] text-zinc-500 dark:text-zinc-400">
                Star the repo and follow along on X for new components.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <a
                  href={X_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bevel-btn inline-flex h-10 items-center justify-center gap-2 rounded-[11px] text-[13px] font-medium text-zinc-900 transition-transform duration-200 hover:-translate-y-[0.5px] active:scale-95 dark:text-zinc-100"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-3.5 w-3.5"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                  <span>Follow</span>
                </a>

                <StarsButton
                  base={starCount ?? 0}
                  href={GITHUB_URL}
                  fullWidth
                  primary
                  tooltipPlacement="top"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
