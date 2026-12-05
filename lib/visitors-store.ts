import { MongoClient, MongoServerError } from "mongodb";
import crypto from "node:crypto";

/**
 * Anonymous first-party visitor analytics.
 *
 * - A random id lives in an httpOnly cookie; only an HMAC of it is stored.
 * - No IP, user agent, referrer or path is persisted.
 * - Unique visitors are deduped per UTC day; per-day dedupe rows expire after 90 days.
 */

export interface SiteStats {
  /** Visitors with activity in the last few minutes. */
  online: number;
  /** All-time unique visitors (by cookie). */
  visitors: number;
  /** All-time page views. */
  pageviews: number;
  today: { visitors: number; pageviews: number };
}

interface StatsDoc {
  _id: string;
  visitors: number;
  pageviews: number;
  updatedAt: Date;
}

interface VisitorDoc {
  _id: string;
  firstSeen: Date;
  lastSeen: Date;
}

interface VisitorDayDoc {
  _id: string;
  day: string;
  createdAt: Date;
}

export const VISITOR_COOKIE = "cui_vid";
export const ONLINE_WINDOW_MS = 3 * 60 * 1000;
const DAY_ROW_TTL_SECONDS = 60 * 60 * 24 * 90;

let client: MongoClient | undefined;
let indexesReady: Promise<void> | undefined;

function db() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is required for visitor analytics.");
  client ??= new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  return client.db();
}

const statsCol = () => db().collection<StatsDoc>("site_stats");
const visitorsCol = () => db().collection<VisitorDoc>("site_visitors");
const visitorDaysCol = () => db().collection<VisitorDayDoc>("site_visitor_days");

function ensureIndexes(): Promise<void> {
  indexesReady ??= Promise.all([
    visitorsCol().createIndex({ lastSeen: -1 }),
    visitorDaysCol().createIndex(
      { createdAt: 1 },
      { expireAfterSeconds: DAY_ROW_TTL_SECONDS }
    ),
  ])
    .then(() => undefined)
    .catch((error) => {
      indexesReady = undefined;
      throw error;
    });
  return indexesReady;
}

export function isValidVisitorId(value: string | undefined): value is string {
  return !!value && /^[0-9a-f-]{36}$/i.test(value);
}

export function newVisitorId(): string {
  return crypto.randomUUID();
}

function hashVisitorId(id: string): string {
  const salt = process.env.VISITOR_HASH_SALT || "composeui-visitors";
  return crypto.createHmac("sha256", salt).update(id).digest("hex").slice(0, 32);
}

function utcDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Upsert by _id; returns true when the document was newly created. */
async function insertedOnUpsert(op: Promise<{ upsertedCount: number }>) {
  try {
    return (await op).upsertedCount === 1;
  } catch (error) {
    // Two concurrent first requests can race on the same _id: the loser is not "new".
    if (error instanceof MongoServerError && error.code === 11000) return false;
    throw error;
  }
}

export async function recordPageview(visitorId: string): Promise<SiteStats> {
  await ensureIndexes();
  const now = new Date();
  const day = utcDay(now);
  const hash = hashVisitorId(visitorId);

  const [newEver, newToday] = await Promise.all([
    insertedOnUpsert(
      visitorsCol().updateOne(
        { _id: hash },
        { $setOnInsert: { firstSeen: now }, $set: { lastSeen: now } },
        { upsert: true }
      )
    ),
    insertedOnUpsert(
      visitorDaysCol().updateOne(
        { _id: `${day}:${hash}` },
        { $setOnInsert: { day, createdAt: now } },
        { upsert: true }
      )
    ),
  ]);

  await statsCol().bulkWrite([
    {
      updateOne: {
        filter: { _id: "total" },
        update: {
          $inc: { visitors: newEver ? 1 : 0, pageviews: 1 },
          $set: { updatedAt: now },
        },
        upsert: true,
      },
    },
    {
      updateOne: {
        filter: { _id: `day:${day}` },
        update: {
          $inc: { visitors: newToday ? 1 : 0, pageviews: 1 },
          $set: { updatedAt: now },
        },
        upsert: true,
      },
    },
  ]);

  return readSiteStats(now);
}

/** Keeps a visitor counted as "online" without adding a page view. */
export async function recordHeartbeat(visitorId: string): Promise<SiteStats> {
  const now = new Date();
  await visitorsCol().updateOne(
    { _id: hashVisitorId(visitorId) },
    { $set: { lastSeen: now } }
  );
  return readSiteStats(now);
}

export async function readSiteStats(now = new Date()): Promise<SiteStats> {
  const [total, today, online] = await Promise.all([
    statsCol().findOne({ _id: "total" }),
    statsCol().findOne({ _id: `day:${utcDay(now)}` }),
    visitorsCol().countDocuments({
      lastSeen: { $gte: new Date(now.getTime() - ONLINE_WINDOW_MS) },
    }),
  ]);

  return {
    online,
    visitors: total?.visitors ?? 0,
    pageviews: total?.pageviews ?? 0,
    today: {
      visitors: today?.visitors ?? 0,
      pageviews: today?.pageviews ?? 0,
    },
  };
}
