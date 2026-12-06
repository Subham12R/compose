"use client";

import { useEffect, useId, useRef, useState } from "react";
import { GlassSwap } from "./glass-swap";
import { createIcon } from "@/components/ui/compose-icons";

const ArrowRight = createIcon("arrow-right", { strokeWidth: 2 });
const Check = createIcon("check", { strokeWidth: 2 });
const GitBranch = createIcon("git-branch", { strokeWidth: 2 });
const GitPullRequest = createIcon("git-pull-request", { strokeWidth: 2 });
const LoaderCircle = createIcon("loader", { strokeWidth: 2, animate: false });
const Rocket = createIcon("rocket", { strokeWidth: 2 });
const Play = createIcon("play", { strokeWidth: 2 });
const Search = createIcon("search", { strokeWidth: 2 });
const Square = createIcon("stop", { strokeWidth: 2 });

const PILL = "inline-flex h-10 items-center justify-center rounded-full border text-[13px] font-medium backdrop-blur-md focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-blue-500 motion-safe:transition-[scale,background-color,box-shadow] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(.22,1.36,.36,1)]";
const PRESS = "motion-safe:hover:scale-[1.035] motion-safe:active:scale-[.96]";
const FROSTED = `${PILL} gap-2 border-zinc-400/35 bg-white/55 px-3.5 text-zinc-800 shadow-[inset_0_1px_1px_#fff,inset_0_-3px_8px_#8fa7d124,0_3px_8px_#11182714] backdrop-saturate-150 dark:border-white/18 dark:bg-white/8 dark:text-zinc-100 dark:shadow-[inset_0_1px_1px_#fff5,inset_0_-3px_8px_#87acfb1c,0_3px_9px_#0005]`;
const CONTROL = `${FROSTED} ${PRESS} hover:bg-white/90 dark:hover:bg-white/15`;
const BLUE = "border-blue-500/80 bg-[linear-gradient(160deg,#ffffff50,transparent_52%,#122a791c)] bg-blue-600 text-white shadow-[inset_0_1px_2px_#fffb,inset_0_-2px_5px_#172b7a66,0_3px_10px_#2e65ea4d] hover:bg-blue-700 dark:border-blue-400/70 dark:bg-blue-600 dark:text-white dark:hover:bg-blue-700";
const ROW = "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-zinc-500/10 focus-visible:outline-2 focus-visible:outline-blue-500";

const BRANCHES = ["main", "preview"];
const REVIEWS = ["Design approved", "Accessibility approved", "Ready to merge"];
const COMMANDS = ["Save changes", "Deploy to preview", "Show reviews"];

export function GlassControls() {
  const [generatingSince, setGeneratingSince] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const [branch, setBranch] = useState(BRANCHES[0]);
  const [panel, setPanel] = useState<"branch" | "reviews" | "search" | null>(null);
  const [deployState, setDeployState] = useState<"ready" | "pending" | "done">("ready");
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const deployTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const searchInput = useRef<HTMLInputElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const branchButton = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const gooId = `deploy-goo-${useId()}`;

  useEffect(() => {
    if (generatingSince === null) return;
    const timer = window.setInterval(() => setElapsed(Math.floor((Date.now() - generatingSince) / 1000)), 250);
    return () => window.clearInterval(timer);
  }, [generatingSince]);

  useEffect(() => () => {
    clearTimeout(saveTimer.current);
    clearTimeout(deployTimer.current);
  }, []);

  useEffect(() => {
    if (panel === "search") searchInput.current?.focus();
  }, [panel]);

  function save() {
    if (saveTimer.current !== undefined) return;
    setSaveState("saving");
    saveTimer.current = setTimeout(() => {
      setSaveState("saved");
      saveTimer.current = undefined;
    }, 850);
  }

  function deploy() {
    if (deployTimer.current !== undefined) return;
    setDeployState("pending");
    setMessage("");
    setPanel(null);
    deployTimer.current = setTimeout(() => {
      setDeployState("done");
      setMessage("Preview deployed");
      deployTimer.current = setTimeout(() => {
        setDeployState("ready");
        deployTimer.current = undefined;
      }, 1500);
    }, 1150);
  }

  const commands = COMMANDS.filter((label) => label.toLowerCase().includes(query.trim().toLowerCase()));

  function runCommand(label: string) {
    setPanel(null);
    if (label === "Save changes") save();
    if (label === "Deploy to preview") deploy();
    if (label === "Show reviews") setPanel("reviews");
    searchButton.current?.focus();
  }

  return (
    <div
      className="w-full max-w-[460px] px-2 text-zinc-800 dark:text-zinc-100"
      onKeyDown={(event) => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
          event.preventDefault();
          setPanel("search");
        }
        if (event.key === "Escape") {
          if (panel === "search") searchButton.current?.focus();
          setPanel(null);
        }
      }}
    >
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          className={CONTROL}
          aria-label={generatingSince === null ? "Generate" : "Stop generating"}
          onClick={() => {
            setElapsed(0);
            setGeneratingSince(generatingSince === null ? Date.now() : null);
          }}
        >
          <GlassSwap value={String(generatingSince !== null)} className="inline-flex items-center gap-2">
            {generatingSince === null
              ? <><Play size={13} fill="currentColor" aria-hidden /> Generate</>
              : <><Square size={11} fill="currentColor" aria-hidden /> Generating</>}
          </GlassSwap>
          {generatingSince !== null && <span className="font-mono text-xs tabular-nums opacity-65">{Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, "0")}</span>}
        </button>

        <span role="status" className={`${FROSTED} min-w-[90px]`}>
          <GlassSwap value={saveState} className="inline-flex items-center gap-2">
            {saveState === "saving"
              ? <><LoaderCircle size={15} className="motion-safe:animate-spin" aria-hidden /> Saving</>
              : <><Check size={15} className={saveState === "saved" ? "text-emerald-500" : "opacity-60"} aria-hidden /> {saveState === "saved" ? "Saved" : "Up to date"}</>}
          </GlassSwap>
        </span>

        <button type="button" className={`${PILL} ${BLUE} ${PRESS} px-3.5`} onClick={save} aria-disabled={saveState === "saving"}>Save changes</button>

        <button
          type="button"
          aria-busy={deployState === "pending"}
          aria-disabled={deployState !== "ready"}
          aria-label={deployState === "pending" ? "Deploying" : deployState === "done" ? "Deployed" : "Deploy to preview"}
          onClick={deploy}
          data-deploy={deployState}
          className="group/deploy relative h-10 w-[144px] rounded-full text-[13px] font-semibold text-white outline-offset-4 focus-visible:outline-2 focus-visible:outline-blue-500 data-[deploy=pending]:cursor-wait data-[deploy=pending]:text-amber-950 motion-safe:transition-[scale,color] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(.22,1.4,.36,1)] motion-safe:hover:scale-[1.035] motion-safe:active:scale-[.96]"
        >
          <svg className="absolute size-0" aria-hidden="true">
            <filter id={gooId} x="-20%" y="-55%" width="140%" height="210%" colorInterpolationFilters="sRGB">
              <feGaussianBlur in="SourceGraphic" stdDeviation="3.2" result="blur" />
              <feColorMatrix in="blur" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -9" result="neck" />
              <feComposite in="SourceGraphic" in2="neck" operator="over" />
            </filter>
          </svg>
          <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ filter: `url(#${gooId})` }}>
            <span className="absolute inset-y-0 left-0 w-24 rounded-full bg-blue-600 group-data-[deploy=pending]/deploy:w-[140px] group-data-[deploy=pending]/deploy:bg-amber-300 group-data-[deploy=done]/deploy:bg-emerald-600 motion-safe:transition-[width,background-color] motion-safe:duration-[480ms] motion-safe:ease-[cubic-bezier(.24,1.46,.35,1)]" />
            <span className="absolute inset-y-0 right-0 w-10 rounded-full bg-blue-600 group-data-[deploy=pending]/deploy:-translate-x-3 group-data-[deploy=pending]/deploy:bg-amber-300 group-data-[deploy=done]/deploy:bg-emerald-600 motion-safe:transition-[translate,background-color] motion-safe:duration-[540ms] motion-safe:ease-[cubic-bezier(.25,1.52,.38,1)]" />
          </span>
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 grid w-24 place-items-center rounded-full bg-[radial-gradient(ellipse_at_28%_0%,#fff5,transparent_68%)] shadow-[inset_0_1px_2px_#fffa,inset_0_-2px_5px_#171f7238] group-data-[deploy=pending]/deploy:w-[140px] group-data-[deploy=pending]/deploy:pr-9 motion-safe:transition-[width,padding] motion-safe:duration-[480ms] motion-safe:ease-[cubic-bezier(.24,1.46,.35,1)]">
            <GlassSwap value={deployState}>{deployState === "pending" ? "Deploying" : deployState === "done" ? "Deployed" : "Deploy"}</GlassSwap>
          </span>
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 grid w-10 place-items-center rounded-full bg-[radial-gradient(ellipse_at_28%_0%,#fff5,transparent_75%)] shadow-[inset_0_1px_2px_#fffa,inset_0_-2px_5px_#171f7238] group-data-[deploy=pending]/deploy:-translate-x-3 group-data-[deploy=pending]/deploy:bg-none group-data-[deploy=pending]/deploy:shadow-none motion-safe:transition-[translate,box-shadow] motion-safe:duration-[540ms] motion-safe:ease-[cubic-bezier(.25,1.52,.38,1)]">
            <GlassSwap value={deployState} className="grid place-items-center">
              {deployState === "pending" ? <LoaderCircle size={16} className="motion-safe:animate-spin" /> : deployState === "done" ? <ArrowRight size={16} /> : <Rocket size={16} />}
            </GlassSwap>
          </span>
        </button>

        <button ref={branchButton} type="button" className={CONTROL} aria-label={`Branch: ${branch}`} aria-controls={panelId} aria-expanded={panel === "branch"} onClick={() => setPanel(panel === "branch" ? null : "branch")}>
          <GitBranch size={15} aria-hidden /> <GlassSwap value={branch}>{branch}</GlassSwap>
        </button>
        <button type="button" className={CONTROL} aria-controls={panelId} aria-expanded={panel === "reviews"} onClick={() => setPanel(panel === "reviews" ? null : "reviews")}>
          <GitPullRequest size={15} aria-hidden /> Reviews <span className="rounded-full bg-zinc-500/15 px-1.5 text-[11px]">{REVIEWS.length}</span>
        </button>
        <button ref={searchButton} type="button" className={CONTROL} aria-controls={panelId} aria-expanded={panel === "search"} aria-keyshortcuts="Meta+K Control+K" onClick={() => setPanel(panel === "search" ? null : "search")}>
          <Search size={15} aria-hidden /> Search <kbd aria-hidden className="rounded-full bg-zinc-500/10 px-1.5 py-0.5 text-[10px]">⌘ K</kbd>
        </button>
      </div>

      <div id={panelId} hidden={!panel} className="mx-auto mt-3 max-w-[290px] rounded-2xl border border-zinc-400/25 bg-white/70 p-2 text-[13px] shadow-[inset_0_1px_1px_#fff,0_5px_20px_#11182715] backdrop-blur-md dark:bg-zinc-900/80 dark:shadow-[inset_0_1px_1px_#fff3,0_5px_20px_#0004]">
        {panel === "branch" && BRANCHES.map((option) => (
          <button type="button" className={ROW} key={option} onClick={() => { setBranch(option); setPanel(null); branchButton.current?.focus(); }}>
            <GitBranch size={14} aria-hidden /> {option}{branch === option && <Check size={14} className="ml-auto" aria-hidden />}
          </button>
        ))}
        {panel === "reviews" && <ul>{REVIEWS.map((review) => <li className="flex items-center gap-2 px-2 py-1.5" key={review}><Check size={14} className="text-emerald-500" aria-hidden />{review}</li>)}</ul>}
        {panel === "search" && (
          <>
            <input ref={searchInput} aria-label="Search actions" className="mb-1 w-full rounded-lg bg-zinc-500/10 px-2 py-1.5 outline-offset-0 focus-visible:outline-2 focus-visible:outline-blue-500" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search actions…" />
            {commands.length ? commands.map((label) => (
              <button type="button" className={ROW} key={label} onClick={() => runCommand(label)}>{label}</button>
            )) : <p className="px-2 py-1.5 text-zinc-500 dark:text-zinc-400">No matching actions</p>}
          </>
        )}
      </div>
      <p role="status" className="sr-only">{message}</p>
    </div>
  );
}
