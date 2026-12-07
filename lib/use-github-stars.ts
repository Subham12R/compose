"use client";

import { useEffect, useState } from "react";

let cachedStars: number | null | undefined = undefined;
let inflight: Promise<number | null> | null = null;

function fetchStarsOnce(): Promise<number | null> {
  if (cachedStars !== undefined) return Promise.resolve(cachedStars);
  if (inflight) return inflight;

  inflight = fetch("/api/github-stars")
    .then((res) => (res.ok ? res.json() : null))
    .then((data: { stars?: unknown } | null) => {
      const value = typeof data?.stars === "number" ? data.stars : null;
      cachedStars = value;
      return value;
    })
    .catch(() => {
      cachedStars = null;
      return null;
    })
    .finally(() => {
      inflight = null;
    });

  return inflight;
}

export function formatStarCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(count >= 10000 ? 0 : 1)}k`;
  }
  return count.toLocaleString("en-US");
}

export function useGitHubStars(): number | null {
  const [stars, setStars] = useState<number | null>(
    cachedStars === undefined ? null : cachedStars
  );

  useEffect(() => {
    let active = true;
    fetchStarsOnce().then((value) => {
      if (active) setStars(value);
    });
    return () => {
      active = false;
    };
  }, []);

  return stars;
}
