"use client";

import { useState } from "react";
import { CheckIcon, ChevronDownIcon } from "@/components/ui/icons";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandKbd,
  CommandList,
} from "@/components/compose/command";
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/compose/drawer";
import {
  Sheet,
  SheetBackdrop,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/compose/sheet";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "@/components/compose/menubar";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/compose/navigation-menu";
import { Toaster, createToaster } from "@/components/compose/toast";
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@/components/compose/progress";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/compose/dialog";
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/compose/alert-dialog";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/compose/context-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/compose/dropdown-menu";
import { Alert, AlertDescription, AlertIcon, AlertTitle } from "@/components/compose/alert";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/compose/hover-card";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/compose/popover";
import { Skeleton, SkeletonText } from "@/components/compose/skeleton";
import { Spinner } from "@/components/compose/spinner";
import { Tooltip, TooltipArrow, TooltipContent, TooltipTrigger } from "@/components/compose/tooltip";

/* 1. Alert */
export function AlertDemo() {
  const [tone, setTone] = useState<"default" | "success" | "danger">("default");

  return (
    <div className="w-full max-w-[300px] space-y-2.5">
      <Alert key={tone} variant={tone}>
        <AlertIcon variant={tone}>
          {tone === "success" ? (
            <CheckIcon className="h-2.5 w-2.5" drawn />
          ) : tone === "danger" ? (
            "!"
          ) : (
            "i"
          )}
        </AlertIcon>
        <div>
          <AlertTitle>
            {tone === "danger"
              ? "Token mismatch detected"
              : tone === "success"
                ? "Styles published"
                : "Heads up!"}
          </AlertTitle>
          <AlertDescription>
            {tone === "danger"
              ? "Dark mode contrast fell below 4.5:1 threshold."
              : "Update Tailwind v4 tokens directly inside app/globals.css."}
          </AlertDescription>
        </div>
      </Alert>
      <div className="flex justify-center gap-1.5">
        {(["default", "success", "danger"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTone(t)}
            className={`cursor-pointer rounded-full px-2.5 py-0.5 font-mono text-[10px] capitalize transition-all duration-150 ${
              tone === t ? "bevel-btn-primary" : "bevel-btn"
            }`}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}

/* 2. Alert Dialog */
export function AlertDialogDemo() {
  const [confirmed, setConfirmed] = useState(false);

  return (
    <div className="flex w-full max-w-[290px] flex-col items-center gap-2">
      <AlertDialog
        onOpenChange={(open, details) => {
          if (open) setConfirmed(false);
          else if (details.returnValue === "confirm") setConfirmed(true);
        }}
      >
        <AlertDialogTrigger className="text-rose-600 dark:text-rose-400">
          Delete workspace
        </AlertDialogTrigger>
        <AlertDialogBackdrop />
        <AlertDialogContent>
          <AlertDialogTitle>Delete this token pack?</AlertDialogTitle>
          <AlertDialogDescription>This action cannot be undone cleanly once purged.</AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogClose>Cancel</AlertDialogClose>
            <AlertDialogClose value="confirm" variant="primary">
              Continue
            </AlertDialogClose>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {confirmed && (
        <span className="micro-pop inline-flex items-center gap-1 font-mono text-[10px] text-emerald-600 dark:text-emerald-400">
          <CheckIcon className="h-3 w-3" drawn />
          <span>Action confirmed</span>
        </span>
      )}
    </div>
  );
}

/* 3. Command */
const COMMANDS = [
  { label: "Open Workbench", shortcut: "⌘O" },
  { label: "Copy CLI Install", shortcut: "⌘C" },
  { label: "Toggle Dark Mode", shortcut: "⌘D" },
  { label: "Switch to Flat Stroke", shortcut: "⌘F" },
  { label: "Replay Spring Motion", shortcut: "⌘R" },
  { label: "Export Token JSON", shortcut: "⌘E" },
] as const;

export function CommandDemo() {
  const [ran, setRan] = useState<string | null>(null);

  return (
    <Command className="max-w-[290px]" onAction={(value) => setRan(value)}>
      <CommandInput aria-label="Search commands" placeholder="Type a command..." />
      <CommandEmpty>No matching commands</CommandEmpty>
      <CommandList className="max-h-28">
        {COMMANDS.map((cmd) => (
          <CommandItem key={cmd.label} value={cmd.label} className={ran === cmd.label ? "font-medium" : undefined}>
            <span>{cmd.label}</span>
            <CommandKbd>{cmd.shortcut}</CommandKbd>
          </CommandItem>
        ))}
      </CommandList>
      {ran && (
        <p
          key={ran}
          className="micro-pop mt-1.5 flex items-center gap-1.5 border-t border-black/[0.06] px-2 pt-1.5 font-mono text-[10px] text-zinc-500 dark:border-white/[0.08] dark:text-zinc-400"
        >
          <CheckIcon className="h-2.5 w-2.5 text-emerald-500" drawn />
          <span>ran: {ran}</span>
        </p>
      )}
    </Command>
  );
}

/* 4. Context Menu */
const CONTEXT_ACTIONS = ["Copy", "Duplicate", "Inspect", "Delete"] as const;

export function ContextMenuDemo() {
  const [lastAction, setLastAction] = useState<string | null>(null);

  return (
    <div className="w-full max-w-[260px]">
      <ContextMenu onAction={(value) => setLastAction(value)}>
        <ContextMenuTrigger className="h-24 w-full">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Right-click or long-press here
          </span>
          {lastAction && (
            <span key={lastAction} className="micro-pop mt-0.5 font-mono text-[10px] text-zinc-500">
              selected: {lastAction}
            </span>
          )}
        </ContextMenuTrigger>
        <ContextMenuContent>
          {CONTEXT_ACTIONS.map((item) => (
            <ContextMenuItem key={item} value={item} destructive={item === "Delete"}>
              {item}
            </ContextMenuItem>
          ))}
        </ContextMenuContent>
      </ContextMenu>
    </div>
  );
}

/* 5. Dialog */
export function DialogDemo() {
  const [name, setName] = useState("Subham");

  return (
    <div className="flex w-full max-w-[280px] justify-center">
      {/* Inline + trap-focus keeps the demo inside its preview frame; drop both for a page-level modal. */}
      <Dialog modal="trap-focus" closeOnOutsidePress={false}>
        <DialogTrigger className="data-open:sr-only">
          Edit Profile · {name || "User"}
        </DialogTrigger>
        <DialogContent inline className="motion-pop-in">
          <DialogTitle>Edit profile</DialogTitle>
          <DialogDescription className="sr-only">Change the name shown on your profile.</DialogDescription>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-label="Profile name"
            className="bevel-well mt-2 w-full rounded-[7px] px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-zinc-900/15 focus:outline-none dark:focus:ring-white/20"
          />
          <DialogFooter>
            <DialogClose>Cancel</DialogClose>
            <DialogClose variant="primary" className="px-3">
              Save changes
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* 6. Drawer */
const DRAWER_SPRING = "cubic-bezier(0.32, 0.72, 0, 1)";
const WEEK = [62, 80, 45, 92, 70, 100, 84];

export function DrawerDemo() {
  const [goal, setGoal] = useState(420);
  const [saved, setSaved] = useState(false);

  return (
    <div className="bevel-frame-outer w-full max-w-[300px] rounded-[26px] p-1">
      <div className="relative overflow-hidden rounded-[22px] bg-white p-4 dark:bg-zinc-900">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] text-zinc-500">Today</p>
            <p className="text-[17px] font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">Activity</p>
          </div>
          <span className="grid h-8 w-8 place-items-center rounded-full bg-rose-500/10 text-[13px]">🔥</span>
        </div>
        <div className="mt-3 rounded-[14px] bg-zinc-100 p-3 dark:bg-white/[0.05]">
          <p className="text-[11px] text-zinc-500">Move goal</p>
          <p className="text-[20px] font-semibold text-zinc-950 tabular-nums dark:text-zinc-50">
            {goal} <span className="text-[12px] font-normal text-zinc-500">kcal/day</span>
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-rose-500 to-orange-400"
              style={{ width: `${Math.min(100, (310 / goal) * 100)}%`, transition: `width 600ms ${DRAWER_SPRING}` }}
            />
          </div>
        </div>

        <Drawer
          onOpenChange={(open, details) => {
            if (open) setSaved(false);
            else if (details.returnValue === "submit") setSaved(true);
          }}
        >
          <DrawerTrigger className="mt-3 w-full">{saved ? "Goal updated ✓" : "Edit goal"}</DrawerTrigger>
          <DrawerBackdrop />
          <DrawerContent className="mx-auto max-w-[420px]">
            <div className="space-y-3">
              <div className="drawer-rise flex items-start justify-between" style={{ animationDelay: "60ms" }}>
                <div>
                  <DrawerTitle>Move goal</DrawerTitle>
                  <DrawerDescription>Set your daily activity goal.</DrawerDescription>
                </div>
                <DrawerClose variant="icon" aria-label="Close">
                  ✕
                </DrawerClose>
              </div>

              <div className="drawer-rise flex items-center justify-between" style={{ animationDelay: "110ms" }}>
                <button
                  type="button"
                  onClick={() => setGoal((g) => Math.max(200, g - 10))}
                  aria-label="Decrease goal"
                  className="bevel-btn grid h-8 w-8 cursor-pointer place-items-center rounded-full text-[15px] active:scale-90"
                >
                  −
                </button>
                <div className="text-center">
                  <p
                    key={goal}
                    aria-live="polite"
                    className="micro-pop text-[34px] leading-none font-semibold tracking-tight text-zinc-950 tabular-nums dark:text-zinc-50"
                  >
                    {goal}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">kcal / day</p>
                </div>
                <button
                  type="button"
                  onClick={() => setGoal((g) => Math.min(900, g + 10))}
                  aria-label="Increase goal"
                  className="bevel-btn grid h-8 w-8 cursor-pointer place-items-center rounded-full text-[15px] active:scale-90"
                >
                  +
                </button>
              </div>

              <div className="drawer-rise flex h-14 items-end gap-1.5 px-1" style={{ animationDelay: "160ms" }} aria-hidden="true">
                {WEEK.map((h, i) => (
                  <span
                    key={i}
                    className="drawer-bar flex-1 rounded-t-[6px] rounded-b-[3px] bg-gradient-to-t from-rose-500 to-orange-400"
                    style={{
                      height: `${Math.min(100, (h * goal) / 600)}%`,
                      animationDelay: `${200 + i * 45}ms`,
                      transition: `height 500ms ${DRAWER_SPRING}`,
                    }}
                  />
                ))}
              </div>

              <DrawerClose variant="primary" value="submit" className="drawer-rise" style={{ animationDelay: "220ms" }}>
                Set goal
              </DrawerClose>
            </div>
          </DrawerContent>
        </Drawer>

        <div className="mt-3 space-y-1.5">
          {["Morning walk", "Cycling"].map((t, i) => (
            <div key={t} className="flex items-center justify-between rounded-[10px] px-1 text-[11.5px] text-zinc-600 dark:text-zinc-400">
              <span>{t}</span>
              <span className="tabular-nums">{[120, 190][i]} kcal</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* 7. Dropdown Menu */
const ACCOUNT_OPTIONS = ["Profile", "Billing", "Shortcuts", "Sign out"] as const;

export function DropdownMenuDemo() {
  const [picked, setPicked] = useState<string>("Profile");

  return (
    <div className="w-full max-w-[210px]">
      <DropdownMenu onAction={(value) => setPicked(value)}>
        <DropdownMenuTrigger className="group w-full">
          <span key={picked} className="micro-pop">
            Account ({picked})
          </span>
          <ChevronDownIcon className="h-3 w-3 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-open:rotate-180" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-(--anchor-width)">
          {ACCOUNT_OPTIONS.map((opt) => (
            <DropdownMenuItem key={opt} value={opt} destructive={opt === "Sign out"}>
              <span>{opt}</span>
              {picked === opt && <CheckIcon className="h-3 w-3" drawn />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/* 8. Hover Card */
export function HoverCardDemo() {
  return (
    <div className="flex flex-col items-center gap-2">
      <HoverCard delay={150}>
        {/* Rendered as a span because previews sit inside link cards; in your app pass href instead. */}
        <HoverCardTrigger render={<span tabIndex={0} />}>@composeui</HoverCardTrigger>
        <HoverCardContent>
          <div className="flex items-start gap-2.5">
            <span className="bevel-btn flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-semibold">
              CU
            </span>
            <div>
              <p className="text-xs font-semibold text-zinc-950 dark:text-zinc-50">ComposeUI</p>
              <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                Tactile components sculpted for Next.js & Tailwind v4.
              </p>
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>
      <span className="font-mono text-[10px] text-zinc-400">hover or focus the handle</span>
    </div>
  );
}

/* 9. Menubar */
const MENUS = {
  File: ["New Tab", "Save", "Export"],
  Edit: ["Undo", "Redo", "Find"],
  View: ["Zoom In", "Toggle Dark", "Reset"],
} as const;

export function MenubarDemo() {
  const [lastCmd, setLastCmd] = useState<string | null>(null);

  return (
    <div className="w-full max-w-[270px] space-y-1.5">
      <Menubar aria-label="Editor">
        {(Object.keys(MENUS) as Array<keyof typeof MENUS>).map((menu) => (
          <MenubarMenu key={menu} onAction={(value) => setLastCmd(value)}>
            <MenubarTrigger>{menu}</MenubarTrigger>
            <MenubarContent>
              {MENUS[menu].map((sub) => (
                <MenubarItem key={sub} value={sub}>
                  {sub}
                </MenubarItem>
              ))}
            </MenubarContent>
          </MenubarMenu>
        ))}
      </Menubar>
      <p className="h-4 text-center font-mono text-[10px] text-zinc-500">
        {lastCmd ? (
          <span key={lastCmd} className="micro-pop inline-block">
            ran: {lastCmd}
          </span>
        ) : (
          "open a menu, then use arrow keys"
        )}
      </p>
    </div>
  );
}

/* 10. Navigation Menu */
export function NavigationMenuDemo() {
  return (
    <div className="flex w-full max-w-[300px] justify-center pb-16">
      <NavigationMenu aria-label="Docs">
        <NavigationMenuList>
          <NavigationMenuItem value="guide">
            <NavigationMenuTrigger>Guide</NavigationMenuTrigger>
            <NavigationMenuContent>
              <p className="px-2 pb-1">Copy CSS tokens into globals.css and compose freely.</p>
              <NavigationMenuLink href="/docs">Getting started</NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem value="primitives">
            <NavigationMenuTrigger>Primitives</NavigationMenuTrigger>
            <NavigationMenuContent>
              <p className="px-2 pb-1">Explore 60+ beveled UI controls, inputs, overlays, and charts.</p>
              <NavigationMenuLink href="/components">Browse components</NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  );
}

/* 11. Popover */
export function PopoverDemo() {
  const [width, setWidth] = useState("100%");
  const [radius, setRadius] = useState("12px");

  return (
    <div className="w-full max-w-[230px]">
      <Popover defaultOpen>
        <PopoverTrigger className="w-full">
          {(state) => (state.open ? "Close dimensions" : "Open dimensions")}
        </PopoverTrigger>
        {/* inline keeps the open demo inside its preview frame; drop it to float beside the trigger. */}
        <PopoverContent inline className="motion-pop-in mt-2 w-full">
          <PopoverTitle className="sr-only">Dimensions</PopoverTitle>
          <div className="space-y-2">
            <label className="flex items-center justify-between gap-2">
              <span className="text-zinc-500">Width</span>
              <input
                type="text"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                className="bevel-well w-20 rounded px-2 py-1 font-mono text-[11px] focus:outline-none"
              />
            </label>
            <label className="flex items-center justify-between gap-2">
              <span className="text-zinc-500">Radius</span>
              <input
                type="text"
                value={radius}
                onChange={(e) => setRadius(e.target.value)}
                className="bevel-well w-20 rounded px-2 py-1 font-mono text-[11px] focus:outline-none"
              />
            </label>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

/* 12. Progress */
export function ProgressDemo() {
  const [value, setValue] = useState(64);

  return (
    <div className="w-full max-w-[260px] space-y-2.5">
      <Progress value={value}>
        <div className="flex justify-between">
          <ProgressLabel>{value === 100 ? "Bundle ready" : "Bundle build"}</ProgressLabel>
          <ProgressValue key={value} className="micro-pop" />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
      <div className="flex justify-center gap-1.5">
        {[25, 64, 100].map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setValue(v)}
            className={`cursor-pointer rounded-full px-2.5 py-0.5 font-mono text-[10px] transition-all duration-150 ${
              value === v ? "bevel-btn-primary" : "bevel-btn"
            }`}
          >
            {v}%
          </button>
        ))}
      </div>
    </div>
  );
}

/* 13. Sheet */
export function SheetDemo() {
  return (
    <div className="bevel-well flex h-36 w-full max-w-[290px] items-center justify-center rounded-[12px] p-3">
      <Sheet>
        <SheetTrigger className="rounded-[8px] px-2.5 py-1 text-[11px]">Open inspector</SheetTrigger>
        <SheetBackdrop />
        <SheetContent className="flex flex-col justify-between pt-4">
          <div>
            <SheetTitle>Inspector</SheetTitle>
            <SheetDescription>Edit properties</SheetDescription>
          </div>
          <SheetClose variant="primary">Done</SheetClose>
        </SheetContent>
      </Sheet>
    </div>
  );
}

/* 15. Skeleton */
export function SkeletonDemo() {
  const [loading, setLoading] = useState(true);

  return (
    <div className="w-full max-w-[270px] space-y-3">
      <div className="bevel-surface flex items-center gap-3 rounded-[12px] p-3">
        {loading ? (
          <>
            <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
            <SkeletonText lines={2} className="flex-1" />
          </>
        ) : (
          <div className="ai-fade-up flex items-center gap-3">
            <span className="bevel-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold">
              UI
            </span>
            <div>
              <p className="text-xs font-semibold text-zinc-950 dark:text-zinc-50">
                ComposeUI Ready
              </p>
              <p className="text-[11px] text-zinc-500">All presets hydrated</p>
            </div>
          </div>
        )}
      </div>
      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => setLoading((l) => !l)}
          className="bevel-btn cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium"
        >
          {loading ? "Show loaded" : "Show skeleton"}
        </button>
      </div>
    </div>
  );
}

/* 16. Spinner */
export function SpinnerDemo() {
  const [size, setSize] = useState<"sm" | "md" | "lg">("md");

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="bevel-surface flex h-12 w-12 items-center justify-center rounded-[12px]">
        <Spinner size={size} />
      </div>
      <div className="flex gap-1.5">
        {(["sm", "md", "lg"] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSize(s)}
            className={`cursor-pointer rounded-full px-2.5 py-0.5 font-mono text-[10px] transition-all duration-150 ${
              size === s ? "bevel-btn-primary" : "bevel-btn"
            }`}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

/* 17. Toast */
export function ToastDemo() {
  // A queue of its own, so the demo's toasts don't mix with the app's.
  const [demoToaster] = useState(() => createToaster());

  return (
    <div className="flex w-full max-w-[290px] flex-col items-center gap-2.5">
      <button
        type="button"
        onClick={() =>
          demoToaster("Event scheduled", {
            description: "Friday, Dec 4 at 4:30 PM",
            action: { label: "Undo", onAction: () => undefined },
          })
        }
        className="bevel-btn cursor-pointer rounded-[9px] px-3.5 py-1.5 text-xs font-medium"
      >
        Show toast
      </button>
      <Toaster toaster={demoToaster} />
    </div>
  );
}

/* 18. Tooltip */
export function TooltipDemo() {
  return (
    <div className="flex items-center gap-2 pt-8">
      <Tooltip delay={200}>
        <TooltipTrigger className="bevel-btn rounded-[8px] px-3 py-1.5 text-xs font-medium">Hover me</TooltipTrigger>
        <TooltipContent sideOffset={8}>
          Copy bevel token
          <TooltipArrow />
        </TooltipContent>
      </Tooltip>
      <Tooltip delay={200}>
        <TooltipTrigger className="bevel-btn rounded-[8px] px-3 py-1.5 text-xs font-medium">Or me</TooltipTrigger>
        <TooltipContent sideOffset={8}>
          Inspect R 12 bounds
          <TooltipArrow />
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
