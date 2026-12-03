const reducedMotionQuery = "(prefers-reduced-motion: reduce)"

export function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia(reducedMotionQuery)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

export function getReducedMotionSnapshot() {
  return window.matchMedia(reducedMotionQuery).matches
}

export function getReducedMotionServerSnapshot() {
  return true
}

