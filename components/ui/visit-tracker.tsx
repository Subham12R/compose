"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { sendVisit } from "@/lib/visitor-stats-client";

/** Records one page view per route and a heartbeat while visible. Renders nothing. */
export default function VisitTracker() {
  const pathname = usePathname();
  const lastPathRef = useRef<string | null>(null);

  useEffect(() => {
    // Guard against StrictMode's double effect run counting a view twice.
    if (lastPathRef.current === pathname) return;
    lastPathRef.current = pathname;
    void sendVisit("pageview");
  }, [pathname]);

  // Heartbeat while the tab is visible, so the live viewer count stays accurate.
  useEffect(() => {
    const beat = () => {
      if (document.visibilityState === "visible") void sendVisit("heartbeat");
    };
    const id = window.setInterval(beat, 45_000);
    document.addEventListener("visibilitychange", beat);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", beat);
    };
  }, []);

  return null;
}
