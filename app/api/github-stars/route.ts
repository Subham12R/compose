import { NextResponse } from "next/server";

const REPO = "Subham12R/compose";

export async function GET() {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "composeui-web",
  };
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}`, {
      headers,
      next: { revalidate: 300 },
    });

    if (!res.ok) {
      return NextResponse.json(
        { stars: null },
        {
          headers: {
            "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
          },
        }
      );
    }

    const data = (await res.json()) as { stargazers_count?: unknown };
    const stars =
      typeof data.stargazers_count === "number" ? data.stargazers_count : null;

    return NextResponse.json(
      { stars },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  } catch {
    return NextResponse.json({ stars: null }, { status: 200 });
  }
}
