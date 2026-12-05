"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Site-wide scroll reveal. Finds the content blocks inside <main> and the
 * footer, hides the ones below the fold, and fades/lifts them in as they
 * enter the viewport.
 */

const STAGGER_MS = 70;
const MAX_STAGGER = 6;

const KEYFRAMES: Keyframe[] = [
  { opacity: 0, transform: "translate3d(0, 22px, 0) scale(0.985)", filter: "blur(6px)" },
  { opacity: 1, transform: "none", filter: "blur(0)" },
];

// Walk down single-child wrappers so we reveal meaningful pieces,
// not one giant container.
function collectTargets(root: Element): Element[] {
  let node: Element = root;
  while (node.children.length === 1) node = node.children[0];
  return Array.from(node.children);
}

// Break up anything much taller than the viewport (long lists, grids)
// so each card reveals on its own as you scroll.
function refine(el: Element, viewportH: number, depth = 0): Element[] {
  const tall = el.getBoundingClientRect().height > viewportH * 0.9;
  if (!tall || depth > 4) return [el];
  const kids = collectTargets(el);
  if (kids.length < 2) return [el];
  return kids.flatMap((k) => refine(k, viewportH, depth + 1));
}

export default function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const main = document.querySelector("main");
    const roots: Element[] = [];
    if (main) {
      for (const child of collectTargets(main)) {
        if (child.id === "hero") continue;
        if (child.tagName === "SECTION") roots.push(...collectTargets(child));
        else roots.push(child);
      }
    }
    const footer = document.querySelector("body > footer, footer");
    if (footer) roots.push(...collectTargets(footer));

    const viewportH = window.innerHeight;
    const targets: HTMLElement[] = roots.flatMap((el) => refine(el, viewportH)).filter((el) => {
      if (!(el instanceof HTMLElement)) return false;
      if (el.closest("#hero")) return false;
      const r = el.getBoundingClientRect();
      if (r.height === 0) return false;
      // Already on screen at mount: leave it alone (no flash).
      return r.top > viewportH * 0.92;
    }) as HTMLElement[];

    // Web Animations only: no attributes/classes are written to the DOM,
    // so React hydration never sees a mismatch, and once an animation
    // finishes nothing lingers (no transform left on the element).
    const animations = new Map<Element, Animation>();
    for (const el of targets) {
      const anim = el.animate(KEYFRAMES, {
        duration: 750,
        easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
        fill: "backwards",
      });
      anim.pause(); // held on the first frame (hidden) until it scrolls in
      animations.set(el, anim);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        let n = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          const anim = animations.get(entry.target);
          if (!anim) continue;
          // Stagger siblings that enter together.
          anim.currentTime = -Math.min(n, MAX_STAGGER) * STAGGER_MS;
          anim.play();
          n++;
        }
      },
      { rootMargin: "0px 0px -24px 0px", threshold: 0 }
    );

    targets.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
      animations.forEach((anim) => anim.cancel());
    };
  }, [pathname]);

  return null;
}
