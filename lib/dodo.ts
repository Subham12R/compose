import DodoPayments from "dodopayments";

export function isDodoConfigured() {
  return Boolean(process.env.DODO_PAYMENTS_API_KEY && process.env.DODO_PAYMENTS_WEBHOOK_KEY &&
    process.env.DODO_SPONSOR_PRODUCT_ID && process.env.DODO_RETURN_URL);
}

export function dodo() {
  const environment = process.env.DODO_PAYMENTS_ENVIRONMENT ?? "test_mode";
  if (environment !== "test_mode" && environment !== "live_mode") throw new Error("Invalid Dodo environment");
  return new DodoPayments({ bearerToken: process.env.DODO_PAYMENTS_API_KEY, environment });
}
