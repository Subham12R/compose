import { dodo } from "@/lib/dodo";
import { applyDodoPayment } from "@/lib/sponsors-store";

export async function POST(request: Request) {
  if (!process.env.DODO_PAYMENTS_WEBHOOK_KEY) return new Response(null, { status: 503 });
  const client = dodo();
  const raw = await request.text();
  let event;
  try {
    event = client.webhooks.unwrap(raw, { headers: Object.fromEntries(request.headers) });
  } catch {
    return new Response("Invalid webhook", { status: 401 });
  }
  if (event.type === "payment.succeeded" || event.type === "payment.failed" ||
      event.type === "payment.cancelled" || event.type === "refund.succeeded") {
    const payment = await client.payments.retrieve(event.data.payment_id);
    if (payment.metadata.app === "composeui-sponsors") {
      await applyDodoPayment(request.headers.get("webhook-id")!, payment);
    }
  }
  return new Response(null, { status: 204 });
}
