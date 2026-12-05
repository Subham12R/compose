import { SPONSOR_SLOTS, type SponsorSlotId } from "./sponsor-pricing";

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; field?: string };

export interface ValidatedSponsorDraft {
  slotId: SponsorSlotId;
  brandName: string;
  websiteUrl: string;
  tagline: string;
  xHandle: string;
  logoUrl: string;
  contactEmail: string;
}

export interface ValidatedLogoFile {
  ext: "png" | "jpg" | "webp" | "svg";
  contentType: string;
  buffer: Buffer;
}

const SLOT_SET = new Set<string>(SPONSOR_SLOTS);
const LOCAL_LOGO_PATH_RE = /^\/api\/sponsors\/logo\/[a-f0-9-]{36}\.(png|jpg|webp|svg)$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const X_HANDLE_RE = /^@[A-Za-z0-9_]{1,15}$/;
const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g;

function cleanText(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.replace(CONTROL_CHARS_RE, "").trim();
}

export function isValidSlotId(value: unknown): value is SponsorSlotId {
  return typeof value === "string" && SLOT_SET.has(value);
}

export function normalizeWebsiteUrl(raw: unknown): string | null {
  const cleaned = cleanText(raw);
  if (!cleaned || cleaned.length > 200) return null;

  const lower = cleaned.toLowerCase();
  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("data:") ||
    lower.startsWith("vbscript:") ||
    lower.startsWith("file:")
  ) {
    return null;
  }

  const withScheme = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    if (!parsed.hostname || !parsed.hostname.includes(".")) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function validateLogoUrl(raw: unknown): string | null {
  const cleaned = cleanText(raw);
  if (!cleaned) return "";
  if (cleaned.length > 260) return null;

  if (LOCAL_LOGO_PATH_RE.test(cleaned)) {
    return cleaned;
  }

  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== "https:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function validateSponsorDraft(input: unknown): ValidationResult<ValidatedSponsorDraft> {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "Request body must be a JSON object." };
  }

  const record = input as Record<string, unknown>;

  const rawSlot = cleanText(record.slotId);
  if (!isValidSlotId(rawSlot)) {
    return { ok: false, error: "Please select a valid sponsor slot.", field: "slotId" };
  }

  const brandName = cleanText(record.brandName);
  if (brandName.length < 2 || brandName.length > 40) {
    return {
      ok: false,
      error: "Brand name must be between 2 and 40 characters.",
      field: "brandName",
    };
  }

  const websiteUrl = normalizeWebsiteUrl(record.websiteUrl);
  if (!websiteUrl) {
    return {
      ok: false,
      error: "Enter a valid website URL (for example https://acme.dev).",
      field: "websiteUrl",
    };
  }

  const contactEmail = cleanText(record.contactEmail).toLowerCase();
  if (!EMAIL_RE.test(contactEmail) || contactEmail.length > 120) {
    return {
      ok: false,
      error: "Enter a valid contact email for your receipt.",
      field: "contactEmail",
    };
  }

  const tagline = cleanText(record.tagline);
  if (tagline.length > 90) {
    return {
      ok: false,
      error: "Tagline must be 90 characters or fewer.",
      field: "tagline",
    };
  }

  let xHandle = cleanText(record.xHandle);
  if (xHandle) {
    if (!xHandle.startsWith("@")) {
      xHandle = `@${xHandle}`;
    }
    if (!X_HANDLE_RE.test(xHandle)) {
      return {
        ok: false,
        error: "X handle must be letters, numbers, or underscores (up to 15 chars).",
        field: "xHandle",
      };
    }
  }

  const logoUrl = validateLogoUrl(record.logoUrl);
  if (logoUrl === null) {
    return {
      ok: false,
      error: "Logo URL must be an uploaded sponsor asset or an https:// image URL.",
      field: "logoUrl",
    };
  }

  return {
    ok: true,
    data: {
      slotId: rawSlot,
      brandName,
      websiteUrl,
      tagline,
      xHandle,
      logoUrl,
      contactEmail,
    },
  };
}

const MAX_LOGO_BYTES = 1_048_576; // 1 MB

function hasBytesAt(buf: Buffer, offset: number, bytes: readonly number[]): boolean {
  if (buf.length < offset + bytes.length) return false;
  return bytes.every((b, idx) => buf[offset + idx] === b);
}

function isSafeSvg(text: string): boolean {
  const lower = text.toLowerCase();
  if (!lower.includes("<svg")) return false;
  if (lower.includes("<script") || lower.includes("</script")) return false;
  if (lower.includes("<foreignobject") || lower.includes("<iframe")) return false;
  if (lower.includes("<object") || lower.includes("<embed")) return false;
  if (lower.includes("javascript:") || lower.includes("vbscript:")) return false;
  if (lower.includes("data:text/html")) return false;
  if (/\son[a-z]+\s*=/i.test(text)) return false;
  return true;
}

export function validateLogoUpload(
  buffer: Buffer,
  mimeHint: string
): ValidationResult<ValidatedLogoFile> {
  if (buffer.length === 0) {
    return { ok: false, error: "Uploaded file is empty." };
  }
  if (buffer.length > MAX_LOGO_BYTES) {
    return { ok: false, error: "Logo image must be 1 MB or smaller." };
  }

  // PNG magic: 89 50 4E 47 0D 0A 1A 0A
  if (hasBytesAt(buffer, 0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return { ok: true, data: { ext: "png", contentType: "image/png", buffer } };
  }

  // JPEG magic: FF D8 FF
  if (hasBytesAt(buffer, 0, [0xff, 0xd8, 0xff])) {
    return { ok: true, data: { ext: "jpg", contentType: "image/jpeg", buffer } };
  }

  // WebP magic: RIFF....WEBP
  if (
    hasBytesAt(buffer, 0, [0x52, 0x49, 0x46, 0x46]) &&
    hasBytesAt(buffer, 8, [0x57, 0x45, 0x42, 0x50])
  ) {
    return { ok: true, data: { ext: "webp", contentType: "image/webp", buffer } };
  }

  // Sanitized SVG check
  const hint = mimeHint.toLowerCase();
  if (hint.includes("svg") || buffer.toString("utf8", 0, 256).toLowerCase().includes("<svg")) {
    const svgText = buffer.toString("utf8");
    if (!isSafeSvg(svgText)) {
      return {
        ok: false,
        error: "SVG contains blocked active scripts or event handlers.",
      };
    }
    return {
      ok: true,
      data: {
        ext: "svg",
        contentType: "image/svg+xml",
        buffer: Buffer.from(svgText, "utf8"),
      },
    };
  }

  return {
    ok: false,
    error: "Only PNG, JPG, WebP, or sanitized SVG images are accepted.",
  };
}
