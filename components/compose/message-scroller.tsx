"use client";

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { ScrollArea } from "@/components/compose/scroll-area";
import { cn } from "@/lib/utils";

/**
 * ComposeUI Message Scroller: auto-scrolling message viewport built on ScrollArea
 * that pauses when you scroll up and surfaces a "Jump to latest" button.
 */

export interface MessageScrollerProps {
  /** Change this value (e.g. messages.length) whenever a new message arrives. */
  scrollKey?: string | number;
  className?: string;
  viewportClassName?: string;
  children: ReactNode;
}

function MessageScroller({
  scrollKey,
  className,
  viewportClassName,
  children,
}: MessageScrollerProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const pinnedRef = useRef(true);
  const [showJump, setShowJump] = useState(false);

  function getViewport() {
    return wrapRef.current?.querySelector<HTMLElement>("[data-slot='scroll-area-viewport']") ?? null;
  }

  function scrollToLatest(smooth = true) {
    const vp = getViewport();
    if (!vp) return;
    pinnedRef.current = true;
    setShowJump(false);
    vp.scrollTo({ top: vp.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  }

  useEffect(() => {
    const vp = getViewport();
    if (!vp) return;
    const onScroll = () => {
      const distanceFromBottom = vp.scrollHeight - vp.scrollTop - vp.clientHeight;
      const nearBottom = distanceFromBottom < 20;
      pinnedRef.current = nearBottom;
      setShowJump(!nearBottom);
    };
    vp.addEventListener("scroll", onScroll, { passive: true });
    return () => vp.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!pinnedRef.current) return;
    const vp = getViewport();
    if (!vp) return;
    vp.scrollTo({ top: vp.scrollHeight, behavior: "smooth" });
  }, [scrollKey]);

  return (
    <div
      ref={wrapRef}
      data-slot="message-scroller"
      className={cn("bevel-well relative overflow-hidden rounded-[10px]", className)}
    >
      <ScrollArea
        aria-label="Messages"
        className="h-32"
        viewportClassName={cn("p-2.5 text-left", viewportClassName)}
      >
        <div className="space-y-1.5">{children}</div>
      </ScrollArea>

      {showJump && (
        <button
          type="button"
          onClick={() => scrollToLatest(true)}
          className="bevel-btn-primary motion-pop-in absolute right-2.5 bottom-2 z-10 cursor-pointer rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium motion-reduce:animate-none"
        >
          Jump to latest ↓
        </button>
      )}
    </div>
  );
}

function MessageScrollerItem({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="message-scroller-item"
      className={cn(
        "bevel-surface ai-fade-up rounded-[8px] px-2.5 py-1.5 text-[11px] text-zinc-800 transition-[transform,opacity,filter] duration-150 motion-reduce:animate-none dark:text-zinc-200",
        className
      )}
      {...props}
    />
  );
}

export { MessageScroller, MessageScrollerItem };
