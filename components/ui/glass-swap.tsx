"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function GlassSwap({ value, children, className }: {
  value: string;
  children: ReactNode;
  className?: string;
}) {
  const node = useRef<HTMLSpanElement>(null);
  const previous = useRef(value);

  useEffect(() => {
    if (previous.current === value) return;
    previous.current = value;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const animation = node.current?.animate(
      reduce
        ? [{ opacity: .65 }, { opacity: 1 }]
        : [
            { opacity: .3, transform: "translateY(4px) scale(.92)", filter: "blur(3px)" },
            { opacity: 1, transform: "translateY(-1px) scale(1.035)", filter: "blur(0)", offset: .68 },
            { opacity: 1, transform: "translateY(0) scale(1)", filter: "blur(0)" },
          ],
      { duration: reduce ? 140 : 320, easing: "cubic-bezier(.22,1,.36,1)" }
    );
    return () => animation?.cancel();
  }, [value]);

  return <span ref={node} className={className}>{children}</span>;
}
