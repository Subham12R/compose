import { MongoClient, MongoServerError } from "mongodb";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { SPONSOR_SLOTS, type SponsorSlotId } from "./sponsor-pricing";

export type SponsorOrderStatus = "pending" | "active" | "failed" | "refunded";

export interface SponsorOrderRecord {
  orderId: string;
  paymentId: string | null;
  slotId: SponsorSlotId;
  brandName: string;
  websiteUrl: string;
  tagline: string;
  xHandle: string;
  logoUrl: string;
  contactEmail: string;
  currency: "USD" | "INR";
  baseCents: number;
  feeCents: number;
  chargeAmount: number;
  status: SponsorOrderStatus;
  createdAt: string;
  updatedAt: string;
  paidAt: string | null;
}

export interface PublicSponsorSlot {
  slotId: SponsorSlotId;
  label: string;
  occupied: boolean;
  sponsor: {
    brandName: string;
    websiteUrl: string;
    tagline: string;
    xHandle: string;
    logoUrl: string;
    paidAt: string | null;
  } | null;
}

interface SponsorsDatabase {
  ordersById: Record<string, SponsorOrderRecord>;
  processedWebhookEventIds: string[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const PENDING_LOCK_MS = 10 * 60 * 1000;
const MAX_EVENT_LOG = 500;

const SLOT_LABELS: Record<SponsorSlotId, string> = {
  "slot-1": "Slot 01",
  "slot-2": "Slot 02",
  "slot-3": "Slot 03",
  "slot-4": "Slot 04",
  "slot-5": "Slot 05",
  "slot-6": "Add yours",
};

let client: MongoClient | undefined;

function collection() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is required for sponsor storage.");
  client ??= new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  return client.db().collection<{ _id: string; revision: number; state: SponsorsDatabase }>("sponsors");
}

function emptyDb(): SponsorsDatabase {
  return {
    ordersById: {},
    processedWebhookEventIds: [],
  };
}

export async function readSponsorsDb(): Promise<SponsorsDatabase> {
  const snapshot = await collection().findOne({ _id: "slots" });
  return snapshot?.state ?? emptyDb();
}

// Mutators only edit the snapshot, so a concurrent update can safely be retried.
async function withSponsorsDb<T>(mutate: (db: SponsorsDatabase) => T): Promise<T> {
  const sponsors = collection();
  for (let attempt = 0; attempt < 20; attempt++) {
    const snapshot = await sponsors.findOne({ _id: "slots" });
    const state = snapshot?.state ?? emptyDb();
    const result = mutate(state);
    if (snapshot) {
      const write = await sponsors.updateOne(
        { _id: "slots", revision: snapshot.revision },
        { $set: { state }, $inc: { revision: 1 } }
      );
      if (write.matchedCount) return result;
    } else {
      try {
        await sponsors.insertOne({ _id: "slots", revision: 1, state });
        return result;
      } catch (error) {
        if (!(error instanceof MongoServerError && error.code === 11000)) throw error;
      }
    }
  }
  throw new Error("Sponsor storage is busy. Retry the request.");
}

export function isSlotUnavailable(db: SponsorsDatabase, slotId: SponsorSlotId): boolean {
  const now = Date.now();
  return Object.values(db.ordersById).some((order) => {
    if (order.slotId !== slotId) return false;
    if (order.status === "active") return true;
    if (order.status === "pending") {
      const createdMs = Date.parse(order.createdAt);
      return Number.isFinite(createdMs) && now - createdMs < PENDING_LOCK_MS;
    }
    return false;
  });
}

export async function savePendingSponsorOrder(record: SponsorOrderRecord): Promise<boolean> {
  return withSponsorsDb((db) => {
    if (isSlotUnavailable(db, record.slotId)) return false;
    db.ordersById[record.orderId] = record;
    return true;
  });
}

export async function applyDodoPayment(eventId: string, payment: {
  checkout_session_id?: string | null;
  payment_id: string;
  status?: string | null;
  refund_status?: string | null;
  total_amount: number;
  currency: string;
}) {
  if (!payment.checkout_session_id) return;
  const sessionId = payment.checkout_session_id;
  await withSponsorsDb((db) => {
    const order = db.ordersById[sessionId];
    if (!order || db.processedWebhookEventIds.includes(eventId)) return;
    const now = new Date().toISOString();
    if (order.status === "refunded") return;
    if (order.status === "active" && order.paymentId !== payment.payment_id) return;
    if (payment.refund_status === "full") {
      order.status = "refunded";
    } else if (payment.status === "succeeded") {
      if (order.currency !== payment.currency || payment.total_amount < order.chargeAmount) {
        throw new Error("Sponsor payment amount or currency mismatch");
      }
      if (Object.values(db.ordersById).some(other => other.orderId !== sessionId &&
          other.slotId === order.slotId && other.status === "active")) {
        throw new Error("Paid sponsor slot conflict requires reconciliation");
      }
      order.status = "active";
      order.paidAt ??= now;
    } else if (order.status !== "active" && (payment.status === "failed" || payment.status === "cancelled")) {
      order.status = "failed";
    } else return;
    order.paymentId = payment.payment_id;
    order.updatedAt = now;
    db.processedWebhookEventIds = [...db.processedWebhookEventIds, eventId].slice(-MAX_EVENT_LOG);
  });
}

export function buildPublicSlots(db: SponsorsDatabase): PublicSponsorSlot[] {
  const activeBySlot = new Map<SponsorSlotId, SponsorOrderRecord>();

  const activeOrders = Object.values(db.ordersById)
    .filter((o) => o.status === "active")
    .sort((a, b) => (a.paidAt ?? a.updatedAt).localeCompare(b.paidAt ?? b.updatedAt));

  for (const order of activeOrders) {
    if (!activeBySlot.has(order.slotId)) {
      activeBySlot.set(order.slotId, order);
    }
  }

  return SPONSOR_SLOTS.map((slotId) => {
    const match = activeBySlot.get(slotId);
    return {
      slotId,
      label: SLOT_LABELS[slotId],
      occupied: Boolean(match),
      sponsor: match
        ? {
            brandName: match.brandName,
            websiteUrl: match.websiteUrl,
            tagline: match.tagline,
            xHandle: match.xHandle,
            logoUrl: match.logoUrl,
            paidAt: match.paidAt,
          }
        : null,
    };
  });
}

interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
  folder: string;
}

/** Reads CLOUDINARY_URL (cloudinary://key:secret@cloud) or the three separate vars. */
function getCloudinaryConfig(): CloudinaryConfig | null {
  const folder = process.env.CLOUDINARY_FOLDER?.trim() || "composeui/sponsors";
  const url = process.env.CLOUDINARY_URL?.trim();
  if (url) {
    try {
      const parsed = new URL(url);
      if (parsed.protocol === "cloudinary:" && parsed.hostname && parsed.username && parsed.password) {
        return {
          cloudName: parsed.hostname,
          apiKey: decodeURIComponent(parsed.username),
          apiSecret: decodeURIComponent(parsed.password),
          folder,
        };
      }
    } catch {
      // fall through to the separate vars
    }
  }
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (!cloudName || !apiKey || !apiSecret) return null;
  return { cloudName, apiKey, apiSecret, folder };
}

async function uploadToCloudinary(
  config: CloudinaryConfig,
  buffer: Buffer,
  publicId: string,
  contentType: string
): Promise<string> {
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signed = { folder: config.folder, public_id: publicId, timestamp };
  const toSign = Object.entries(signed)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join("&");
  const signature = crypto.createHash("sha1").update(toSign + config.apiSecret).digest("hex");

  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(buffer)], { type: contentType }), publicId);
  form.append("api_key", config.apiKey);
  form.append("folder", signed.folder);
  form.append("public_id", signed.public_id);
  form.append("timestamp", signed.timestamp);
  form.append("signature", signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/image/upload`,
    { method: "POST", body: form }
  );
  if (!res.ok) {
    throw new Error(`Cloudinary upload failed (${res.status})`);
  }
  const json = (await res.json()) as { secure_url?: string };
  if (!json.secure_url) {
    throw new Error("Cloudinary response did not return an asset URL.");
  }
  return json.secure_url;
}

export async function saveSponsorLogo(
  buffer: Buffer,
  ext: "png" | "jpg" | "webp" | "svg",
  contentType: string
): Promise<string> {
  const filename = `${crypto.randomUUID()}.${ext}`;
  const cloudinary = getCloudinaryConfig();
  if (cloudinary) {
    return uploadToCloudinary(cloudinary, buffer, filename.replace(/\.[a-z]+$/, ""), contentType);
  }

  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOADS_DIR, filename), buffer);
  return `/api/sponsors/logo/${filename}`;
}

export async function readLocalSponsorLogo(
  filename: string
): Promise<{ buffer: Buffer; contentType: string } | null> {
  const match = filename.match(/^[a-f0-9-]{36}\.(png|jpg|webp|svg)$/);
  if (!match) return null;

  const ext = match[1];
  const contentType =
    ext === "png"
      ? "image/png"
      : ext === "jpg"
        ? "image/jpeg"
        : ext === "webp"
          ? "image/webp"
          : "image/svg+xml";

  try {
    const buffer = await fs.readFile(path.join(UPLOADS_DIR, filename));
    return { buffer, contentType };
  } catch {
    return null;
  }
}
