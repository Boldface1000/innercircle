import { createFileRoute } from "@tanstack/react-router";
/**
 * Cloudflare Pages Function — Demo Stripe Checkout
 * POST /api/checkout  Body: { tier, mode? }
 * Edge-runtime safe: Web APIs only.
 */
interface Env {
  STRIPE_SECRET_KEY?: string;
  NEXT_PUBLIC_BASE_URL?: string;
}

type TierId = "regular" | "vvip" | "executive" | "gold";

const TIERS: Record<TierId, { name: string; amount: number; mode: "payment" | "subscription" }> = {
  regular: { name: "Regular Membership Fan Card", amount: 50000, mode: "payment" },
  vvip: { name: "VVIP Membership Fan Card", amount: 100000, mode: "payment" },
  executive: { name: "Executive Membership Fan Card", amount: 185000, mode: "subscription" },
  gold: { name: "Gold Executive Membership Fan Card", amount: 250000, mode: "subscription" },
};

const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), {
    status: s,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "access-control-allow-origin": "*",
    },
  });

function mockSessionId() {
  const r = crypto.getRandomValues(new Uint8Array(18));
  return "cs_test_" + btoa(String.fromCharCode(...r)).replace(/[+/=]/g, "");
}

export const Route = createFileRoute("/api/checkout")({
  server: {
    handlers: {
      OPTIONS: async () =>
        new Response(null, {
          status: 204,
          headers: {
            "access-control-allow-origin": "*",
            "access-control-allow-methods": "POST, OPTIONS",
            "access-control-allow-headers": "content-type",
          },
        }),

      POST: async ({ request }) => {
        try {
          const body = (await request.json().catch(() => ({}))) as {
            tier?: TierId;
            mode?: "payment" | "subscription";
          };
          const tierId = body.tier as TierId;
          if (!tierId || !TIERS[tierId]) {
            return json(
              { error: "Invalid `tier`. Expected: regular | vvip | executive | gold." },
              400,
            );
          }

          const tier = TIERS[tierId];
          const mode = body.mode ?? tier.mode;
          const origin = new URL(request.url).origin;
          const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || origin;
          const successUrl = `${baseUrl}/welcome?session_id={CHECKOUT_SESSION_ID}`;
          const cancelUrl = `${baseUrl}/#membership`;

          // ---- PRODUCTION (uncomment after setting STRIPE_SECRET_KEY) ----
          // import Stripe from "stripe";
          // const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
          // httpClient: Stripe.createFetchHttpClient(),
          // apiVersion: "2024-06-20",
          // });
          // const session = await stripe.checkout.sessions.create({
          // mode,
          // line_items: [{
          // price_data: {
          // currency: "usd",
          // unit_amount: tier.amount,
          // product_data: { name: tier.name },
          // ...(mode === "subscription" ? { recurring: { interval: "month" } } : {}),
          // },
          // quantity: 1,
          // }],
          // success_url: successUrl,
          // cancel_url: cancelUrl,
          // metadata: { tier: tierId },
          // });
          // return json({ url: session.url, id: session.id });

          // ---- DEMO MOCK ----
          const sessionId = mockSessionId();
          const mockUrl = `${baseUrl}/welcome?session_id=${sessionId}&tier=${tierId}&mock=1`;
          return json({
            url: mockUrl,
            id: sessionId,
            tier: tierId,
            amount: tier.amount,
            mode,
            success_url: successUrl,
            cancel_url: cancelUrl,
            demo: true,
          });
        } catch (err) {
          return json({ error: err instanceof Error ? err.message : "Checkout failed" }, 500);
        }
      },
    },
  },
});
