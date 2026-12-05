export const SPONSOR_SLOTS = [
  "slot-1",
  "slot-2",
  "slot-3",
  "slot-4",
  "slot-5",
  "slot-6",
] as const;

export type SponsorSlotId = (typeof SPONSOR_SLOTS)[number];

export interface SponsorPricing {
  currency: "USD" | "INR";
  baseUsd: number;
  baseCents: number;
  gatewayFeeCents: number;
  totalCents: number;
  /** Checkout charge amount in smallest currency unit (cents for USD, paise for INR). */
  chargeAmount: number;
  gatewayFeePercent: number;
  gstOnFeePercent: number;
  effectiveFeePercent: number;
  formattedBase: string;
  formattedFee: string;
  formattedTotal: string;
  formattedCharge: string;
}

function readPositiveNumber(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function formatUsd(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function getSponsorPricing(): SponsorPricing {
  const baseUsd = readPositiveNumber(process.env.SPONSOR_BASE_PRICE_USD, 30);
  const gatewayFeePercent = readPositiveNumber(process.env.SPONSOR_FEE_PERCENT, 3);
  const gstOnFeePercent = readPositiveNumber(process.env.SPONSOR_GST_PERCENT, 18);

  const effectiveRate = (gatewayFeePercent * (1 + gstOnFeePercent / 100)) / 100;
  const clampedRate = Math.min(Math.max(effectiveRate, 0), 0.25);

  const baseCents = Math.round(baseUsd * 100);
  const totalCents = Math.round(baseCents / (1 - clampedRate));
  const gatewayFeeCents = totalCents - baseCents;

  const currency =
    process.env.SPONSOR_CURRENCY?.trim().toUpperCase() === "INR" ? "INR" : "USD";
  const usdToInrRate = readPositiveNumber(process.env.USD_TO_INR_RATE, 85);

  const chargeAmount =
    currency === "INR" ? Math.round((totalCents / 100) * usdToInrRate * 100) : totalCents;

  const formattedTotal = formatUsd(totalCents);
  const formattedCharge =
    currency === "INR"
      ? `₹${(chargeAmount / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${formattedTotal})`
      : formattedTotal;

  return {
    currency,
    baseUsd,
    baseCents,
    gatewayFeeCents,
    totalCents,
    chargeAmount,
    gatewayFeePercent,
    gstOnFeePercent,
    effectiveFeePercent: Number((clampedRate * 100).toFixed(2)),
    formattedBase: formatUsd(baseCents),
    formattedFee: formatUsd(gatewayFeeCents),
    formattedTotal,
    formattedCharge,
  };
}
