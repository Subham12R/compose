"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/compose-icons";
import { useInView } from "@/lib/use-in-view";

/* -------------------------------------------------------------------------- */
/*  Avatar status picker: a circular avatar with a status dot on its upper    */
/*  shoulder. Clicking the dot springs the avatar slightly larger and unfolds */
/*  the dot into a floating pill tray of status choices (Online, Focus, Do    */
/*  Not Disturb). Hovering across choices shows a floating label pill above   */
/*  whose text transitions with a soft per-character blur wave.               */
/* -------------------------------------------------------------------------- */

const CSS = `
@keyframes asp-char {
  0% { opacity: 0; filter: blur(4px); transform: translateY(2px); }
  100% { opacity: 1; filter: blur(0); transform: translateY(0); }
}
@keyframes asp-dot-pop {
  0% { transform: scale(0.75); filter: blur(3px); }
  65% { transform: scale(1.12); filter: blur(0); }
  100% { transform: scale(1); filter: blur(0); }
}
@media (prefers-reduced-motion: reduce) {
  .asp-root, .asp-root * { animation: none !important; transition-duration: 1ms !important; }
}
`;

export type PresenceStatusId = "online" | "focus" | "dnd";

export interface PresenceStatusOption {
  id: PresenceStatusId | string;
  label: string;
  color: string;
  icon: ReactNode;
}

const DEFAULT_AVATAR_SRC = "https://randomuser.me/api/portraits/men/32.jpg";

export const DEFAULT_STATUS_OPTIONS: readonly PresenceStatusOption[] = [
  {
    id: "online",
    label: "Online",
    color: "#28d146",
    icon: <Icon name="message-circle" size={22} variant="filled" animate="hover" />,
  },
  {
    id: "focus",
    label: "Focus",
    color: "#f5c700",
    icon: <Icon name="target" size={22} variant="filled" animate="hover" />,
  },
  {
    id: "dnd",
    label: "Do Not Disturb",
    color: "#f47b00",
    icon: <Icon name="moon" size={22} variant="filled" animate="hover" />,
  },
];

export interface AvatarStatusPickerProps {
  src?: string;
  alt?: string;
  fallback?: string;
  size?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (statusId: string) => void;
  options?: readonly PresenceStatusOption[];
  className?: string;
}

export function AvatarStatusPicker({
  src = DEFAULT_AVATAR_SRC,
  alt = "User avatar",
  fallback = "AM",
  size = 84,
  value,
  defaultValue = "online",
  onChange,
  options = DEFAULT_STATUS_OPTIONS,
  className = "",
}: AvatarStatusPickerProps) {
  const [internalStatus, setInternalStatus] = useState(defaultValue);
  const [imgFailed, setImgFailed] = useState(false);
  const statusId = value ?? internalStatus;
  const activeOption = options.find((o) => o.id === statusId) ?? options[0];

  const [open, setOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [changeTick, setChangeTick] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const hoveredOption = options.find((o) => o.id === hoveredId) ?? null;

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
        setHoveredId(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setHoveredId(null);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const pick = (id: string) => {
    if (value === undefined) setInternalStatus(id);
    onChange?.(id);
    setChangeTick((t) => t + 1);
    setOpen(false);
    setHoveredId(null);
  };

  const dotSize = Math.round(size * 0.28);
  const btnSize = 40;
  const trayPad = 5;
  const trayGap = 6;
  const trayW = options.length * btnSize + (options.length - 1) * trayGap + trayPad * 2;
  const trayH = btnSize + trayPad * 2;

  return (
    <div
      ref={rootRef}
      className={`asp-root relative inline-flex items-center select-none ${className}`}
      style={{ height: size + 24, paddingRight: trayW - size * 0.25 }}
    >
      <style href="compose-avatar-status-picker" precedence="default">
        {CSS}
      </style>

      {/* Avatar circle */}
      <div
        className="relative shrink-0"
        style={{ width: size, height: size }}
      >
        <div
          className="h-full w-full overflow-hidden rounded-full bg-zinc-200 shadow-[0_6px_18px_-8px_rgba(0,0,0,0.22)] ring-1 ring-black/5 dark:bg-zinc-800 dark:ring-white/10"
          style={{
            transform: open ? "scale(1.1)" : "scale(1)",
            transition: "transform 440ms cubic-bezier(0.34, 1.4, 0.64, 1)",
          }}
        >
          {src && !imgFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt={alt}
              draggable={false}
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-lg font-semibold text-zinc-600 dark:text-zinc-300">
              {fallback}
            </div>
          )}
        </div>

        {/* Collapsed status dot button */}
        <button
          type="button"
          aria-label={`Status: ${activeOption.label}. Click to change`}
          aria-expanded={open}
          aria-haspopup="listbox"
          onClick={() => setOpen((o) => !o)}
          className="absolute z-10 cursor-pointer rounded-full outline-none ring-[3px] ring-white focus-visible:ring-blue-500/60 dark:ring-zinc-900"
          style={{
            width: dotSize,
            height: dotSize,
            top: 0,
            right: 0,
            backgroundColor: activeOption.color,
            opacity: open ? 0 : 1,
            transform: open ? "scale(0.6)" : "scale(1)",
            pointerEvents: open ? "none" : "auto",
            transition:
              "opacity 180ms ease, transform 320ms cubic-bezier(0.34, 1.4, 0.64, 1), background-color 260ms ease",
          }}
        >
          <span
            key={changeTick}
            className="block h-full w-full rounded-full"
            style={{
              background:
                "radial-gradient(circle at 35% 30%, rgba(255,255,255,0.35), transparent 60%)",
              animation: changeTick > 0 ? "asp-dot-pop 380ms cubic-bezier(0.34, 1.4, 0.64, 1)" : undefined,
            }}
          />
        </button>

        {/* Expanded floating pill tray + tooltip */}
        <div
          className="absolute z-20"
          style={{
            top: -10,
            left: size - Math.round(size * 0.28),
            width: trayW,
            height: trayH,
            pointerEvents: open ? "auto" : "none",
          }}
        >
          {/* Floating label pill above the tray */}
          <div
            className="pointer-events-none absolute bottom-full left-1/2 mb-2.5 flex -translate-x-1/2 justify-center"
            style={{
              opacity: open && hoveredOption ? 1 : 0,
              transform:
                open && hoveredOption
                  ? "translate(-50%, 0px) scale(1)"
                  : "translate(-50%, 6px) scale(0.92)",
              filter: open && hoveredOption ? "blur(0px)" : "blur(4px)",
              transition:
                "opacity 200ms ease, transform 320ms cubic-bezier(0.22, 1, 0.36, 1), filter 220ms ease",
            }}
          >
            <div className="whitespace-nowrap rounded-full bg-white px-3.5 py-1.5 text-[13px] font-medium tracking-[-0.01em] text-zinc-900 shadow-[0_0_0_1px_rgba(0,0,0,0.05),0_6px_18px_-6px_rgba(0,0,0,0.12)] dark:bg-zinc-900 dark:text-zinc-100 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.09),0_8px_20px_-6px_rgba(0,0,0,0.6)]">
              {hoveredOption && (
                <span key={hoveredOption.id} className="inline-flex">
                  {hoveredOption.label.split("").map((ch, idx) => (
                    <span
                      key={`${hoveredOption.id}-${idx}`}
                      className="inline-block"
                      style={{
                        whiteSpace: ch === " " ? "pre" : undefined,
                        animation: `asp-char 240ms ${idx * 16}ms cubic-bezier(0.22, 1, 0.36, 1) both`,
                      }}
                    >
                      {ch}
                    </span>
                  ))}
                </span>
              )}
            </div>
          </div>

          {/* Pill tray holding the 3 status circles */}
          <div
            role="listbox"
            aria-label="Set presence status"
            onPointerLeave={() => setHoveredId(null)}
            className="flex h-full w-full items-center rounded-full bg-white/95 shadow-[0_0_0_1px_rgba(0,0,0,0.045),0_10px_28px_-10px_rgba(0,0,0,0.18)] backdrop-blur-md dark:bg-zinc-900/95 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.09),0_12px_28px_-10px_rgba(0,0,0,0.7)]"
            style={{
              padding: trayPad,
              gap: trayGap,
              transformOrigin: "16px 50%",
              opacity: open ? 1 : 0,
              filter: open ? "blur(0px)" : "blur(6px)",
              transform: open
                ? "translateX(0px) scale(1)"
                : "translateX(-14px) scale(0.35)",
              transition: open
                ? "transform 420ms cubic-bezier(0.34, 1.32, 0.64, 1), opacity 200ms ease, filter 260ms ease"
                : "transform 240ms cubic-bezier(0.5, 0, 0.75, 0), opacity 160ms ease, filter 180ms ease",
            }}
          >
            {options.map((opt, idx) => {
              const isSelected = opt.id === statusId;
              const isHovered = opt.id === hoveredId;
              return (
                <button
                  key={opt.id}
                  ref={(el) => {
                    optionRefs.current[idx] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  aria-label={opt.label}
                  tabIndex={open ? 0 : -1}
                  onPointerEnter={() => setHoveredId(opt.id)}
                  onFocus={() => setHoveredId(opt.id)}
                  onClick={() => pick(opt.id)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight") {
                      e.preventDefault();
                      optionRefs.current[(idx + 1) % options.length]?.focus();
                    } else if (e.key === "ArrowLeft") {
                      e.preventDefault();
                      optionRefs.current[(idx - 1 + options.length) % options.length]?.focus();
                    }
                  }}
                  className="flex shrink-0 cursor-pointer items-center justify-center rounded-full text-white outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/30 dark:focus-visible:ring-white/40"
                  style={{
                    width: btnSize,
                    height: btnSize,
                    backgroundColor: opt.color,
                    transform: isHovered ? "scale(1.08)" : "scale(1)",
                    boxShadow: isSelected
                      ? "inset 0 0 0 2px rgba(255,255,255,0.45)"
                      : undefined,
                    transition: "transform 220ms cubic-bezier(0.34, 1.4, 0.64, 1)",
                  }}
                >
                  {opt.icon}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- demo --------------------------------- */

export function AvatarStatusPickerDemo({ compact = false }: { compact?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef);
  const [status, setStatus] = useState("online");
  const current = DEFAULT_STATUS_OPTIONS.find((o) => o.id === status) ?? DEFAULT_STATUS_OPTIONS[0];

  return (
    <div
      ref={rootRef}
      data-in-view={inView ? "true" : "false"}
      className={`flex w-full flex-col items-center justify-center gap-4 ${compact ? "py-4" : "py-10"}`}
    >
      <AvatarStatusPicker
        value={status}
        onChange={setStatus}
        size={compact ? 68 : 88}
      />
      {!compact && (
        <p className="text-[12px] text-zinc-500 dark:text-zinc-400">
          Click the status dot · Current:{" "}
          <span className="font-medium text-zinc-800 dark:text-zinc-200">{current.label}</span>
        </p>
      )}
    </div>
  );
}
