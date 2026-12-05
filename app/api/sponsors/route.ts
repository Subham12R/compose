import { NextResponse, connection } from "next/server";
import { isDodoConfigured } from "@/lib/dodo";
import { getSponsorPricing } from "@/lib/sponsor-pricing";
import { buildPublicSlots, readSponsorsDb } from "@/lib/sponsors-store";

export async function GET() {
  await connection();

  const pricing = getSponsorPricing();
  let slots = buildPublicSlots({ ordersById: {}, processedWebhookEventIds: [] });
  let checkoutConfigured = isDodoConfigured();

  try {
    const db = await readSponsorsDb();
    slots = buildPublicSlots(db);
  } catch {
    // Gracefully serve empty sponsor slots when MongoDB is unavailable in local dev/preview
    checkoutConfigured = false;
  }

  return NextResponse.json(
    {
      slots,
      pricing,
      checkoutConfigured,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
