import { NextResponse, connection } from "next/server";
import { isDodoConfigured } from "@/lib/dodo";
import { getSponsorPricing } from "@/lib/sponsor-pricing";
import { buildPublicSlots, readSponsorsDb } from "@/lib/sponsors-store";

export async function GET() {
  await connection();

  const db = await readSponsorsDb();
  const slots = buildPublicSlots(db);
  const pricing = getSponsorPricing();
  const checkoutConfigured = isDodoConfigured();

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
