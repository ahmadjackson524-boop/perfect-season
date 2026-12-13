// Perfect Season Sim: Stripe webhook -> marks accounts as Pro.
// Needs one secret in Supabase: STRIPE_WEBHOOK_SECRET (from the Stripe webhook page).
// To give an account Pro by hand: in Stripe, add metadata user_id=<profile id> to its subscription.
import Stripe from "npm:stripe@17.7.0";
import { createClient } from "npm:@supabase/supabase-js@2.119.2";

const stripe = new Stripe("sk_not_used_for_webhooks");
const crypto = Stripe.createSubtleCryptoProvider();
const ACTIVE = ["active", "trialing", "past_due"];

Deno.serve(async (req) => {
  const sig = req.headers.get("stripe-signature");
  const secret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
  if (!sig || !secret) return new Response("missing signature or secret", { status: 400 });
  const body = await req.text();
  let event;
  try {
    event = await stripe.webhooks.constructEventAsync(body, sig, secret, undefined, crypto);
  } catch {
    return new Response("bad signature", { status: 400 });
  }

  let key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  if (!key) {
    try { const k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}"); key = k.default ?? Object.values(k)[0] ?? ""; } catch { /* none */ }
  }
  const db = createClient(Deno.env.get("SUPABASE_URL")!, key, { auth: { persistSession: false } });

  if (event.type === "checkout.session.completed") {
    const s = event.data.object as Stripe.Checkout.Session;
    const uid = s.client_reference_id ?? "";
    if (/^[0-9a-f-]{36}$/i.test(uid)) {
      const { error } = await db.from("profiles")
        .update({ pro: true, stripe_customer: typeof s.customer === "string" ? s.customer : null })
        .eq("id", uid);
      if (error) return new Response(error.message, { status: 500 });
    }
  } else if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
    const sub = event.data.object as Stripe.Subscription;
    const active = event.type === "customer.subscription.updated" && ACTIVE.includes(sub.status);
    const uid = sub.metadata?.user_id ?? "";
    const q = /^[0-9a-f-]{36}$/i.test(uid)
      ? db.from("profiles").update({ pro: active, stripe_customer: String(sub.customer) }).eq("id", uid)
      : db.from("profiles").update({ pro: active }).eq("stripe_customer", String(sub.customer));
    const { error } = await q;
    if (error) return new Response(error.message, { status: 500 });
  }
  return new Response("ok");
});
