import { NextResponse, connection, type NextRequest } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  VISITOR_COOKIE,
  isValidVisitorId,
  newVisitorId,
  readSiteStats,
  recordHeartbeat,
  recordPageview,
  type SiteStats,
} from "@/lib/visitors-store";

const NO_STORE = { "Cache-Control": "no-store" };
const BOT_UA =
  /bot|crawl|spider|slurp|preview|fetch|monitor|headless|lighthouse|pingdom|curl|wget|python|axios|node-fetch|go-http|java\//i;

export async function GET() {
  await connection();
  let stats: SiteStats | null = null;
  try {
    stats = await readSiteStats();
  } catch {
    // MongoDB unavailable (local dev / preview): the counter just hides.
  }
  return NextResponse.json({ stats }, { headers: NO_STORE });
}

export async function POST(request: NextRequest) {
  await connection();

  let kind: "pageview" | "heartbeat" = "pageview";
  try {
    const body = (await request.json()) as { kind?: unknown };
    if (body?.kind === "heartbeat") kind = "heartbeat";
  } catch {
    // Empty / invalid body counts as a page view.
  }

  const ua = request.headers.get("user-agent") ?? "";
  const site = request.headers.get("sec-fetch-site");
  const crossSite = site !== null && site !== "same-origin";
  const limited = !checkRateLimit(
    `visit:${getClientIp(request)}`,
    60,
    60_000
  ).allowed;
  const countable = ua.length > 0 && !BOT_UA.test(ua) && !crossSite && !limited;

  const existing = request.cookies.get(VISITOR_COOKIE)?.value;
  const visitorId = isValidVisitorId(existing) ? existing : newVisitorId();

  let stats: SiteStats | null = null;
  try {
    if (!countable) stats = await readSiteStats();
    else if (kind === "heartbeat") stats = await recordHeartbeat(visitorId);
    else stats = await recordPageview(visitorId);
  } catch {
    stats = null;
  }

  const response = NextResponse.json({ stats }, { headers: NO_STORE });
  if (countable && existing !== visitorId) {
    response.cookies.set(VISITOR_COOKIE, visitorId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  return response;
}
