"use client"

import { useEffect, useState, type RefObject } from "react"

/**
 * Reports whether `el` is near the viewport and the tab is in the foreground.
 * Used to park animation loops, timers and WebGL work that nobody can see.
 */
export function watchVisibility(
  el: Element,
  onChange: (visible: boolean) => void,
  rootMargin = "120px"
): () => void {
  if (typeof IntersectionObserver === "undefined") {
    onChange(true)
    return () => {}
  }
  let onScreen = false
  let last: boolean | null = null
  const emit = () => {
    const next = onScreen && document.visibilityState !== "hidden"
    if (next === last) return
    last = next
    onChange(next)
  }
  const io = new IntersectionObserver(
    (entries) => {
      onScreen = entries[entries.length - 1].isIntersecting
      emit()
    },
    { rootMargin }
  )
  io.observe(el)
  document.addEventListener("visibilitychange", emit)
  return () => {
    io.disconnect()
    document.removeEventListener("visibilitychange", emit)
  }
}

/** `true` while the referenced element is on (or near) screen in a visible tab. */
export function useInView(ref: RefObject<Element | null>, rootMargin?: string): boolean {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    return watchVisibility(el, setInView, rootMargin)
  }, [ref, rootMargin])
  return inView
}

/**
 * A requestAnimationFrame loop that only runs while `el` is visible.
 * Return `false` from `frame` to stop until the element next becomes visible.
 */
export function visibleLoop(
  el: Element,
  frame: (now: number) => boolean | void,
  rootMargin?: string
): () => void {
  let raf = 0
  const tick = (now: number) => {
    raf = 0
    if (frame(now) === false) return
    raf = requestAnimationFrame(tick)
  }
  const stopWatching = watchVisibility(
    el,
    (visible) => {
      if (visible && !raf) raf = requestAnimationFrame(tick)
      else if (!visible && raf) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    },
    rootMargin
  )
  return () => {
    stopWatching()
    if (raf) cancelAnimationFrame(raf)
  }
}
