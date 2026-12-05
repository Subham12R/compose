import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { dodo, isDodoConfigured } from "@/lib/dodo";
import { getSponsorPricing } from "@/lib/sponsor-pricing";
import { validateSponsorDraft } from "@/lib/sponsor-validation";
import {
  isSlotUnavailable,
  savePendingSponsorOrder,
  readSponsorsDb,
} from "@/lib/sponsors-store";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`sponsor-checkout:${ip}`, 10, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many checkout attempts. Retry in ${rate.retryAfterSec}s.` },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const validated = validateSponsorDraft(body);
  if (!validated.ok) {
    return NextResponse.json(
      { error: validated.error, field: validated.field },
      { status: 400 }
    );
  }

  if (!isDodoConfigured()) {
    return NextResponse.json(
      {
        error:
          "Sponsor checkout is currently unavailable.",
      },
      { status: 503 }
    );
  }

  const draft = validated.data;
  const db = await readSponsorsDb();
  if (isSlotUnavailable(db, draft.slotId)) {
    return NextResponse.json(
      { error: "This slot is currently claimed or awaiting payment completion." },
      { status: 409 }
    );
  }

  const pricing = getSponsorPricing();
  try {
    const session = await dodo().checkoutSessions.create({
      product_cart: [{ product_id: process.env.DODO_SPONSOR_PRODUCT_ID!, quantity: 1, amount: pricing.chargeAmount }],
      billing_currency: pricing.currency,
      feature_flags: { allow_currency_selection: false, allow_discount_code: false },
      customer: { email: draft.contactEmail, name: draft.brandName },
      return_url: process.env.DODO_RETURN_URL!,
      metadata: { app: "composeui-sponsors" },
    });
    if (!session.checkout_url) throw new Error("Missing Dodo checkout URL");
    const nowIso = new Date().toISOString();
    const reserved = await savePendingSponsorOrder({
      orderId: session.session_id,
      paymentId: null,
      slotId: draft.slotId,
      brandName: draft.brandName,
      websiteUrl: draft.websiteUrl,
      tagline: draft.tagline,
      xHandle: draft.xHandle,
      logoUrl: draft.logoUrl,
      contactEmail: draft.contactEmail,
      currency: pricing.currency,
      baseCents: pricing.baseCents,
      feeCents: pricing.gatewayFeeCents,
      chargeAmount: pricing.chargeAmount,
      status: "pending",
      createdAt: nowIso,
      updatedAt: nowIso,
      paidAt: null,
    });

    if (!reserved) return NextResponse.json({ error: "This slot was just claimed." }, { status: 409 });

    return NextResponse.json({ checkoutUrl: session.checkout_url }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to start Dodo checkout." }, { status: 502 });
  }
}
