/**
 * Cloudflare Pages Function — Stripe Webhook (Edge-safe, stateless)
 * POST /api/webhook
 *
 * - Verifies the `stripe-signature` header against STRIPE_WEBHOOK_SECRET
 *   using Web Crypto (HMAC-SHA256). No Node `crypto` module.
 * - Listens for `checkout.session.completed`.
 * - On success: creates a single-use, 24h Telegram invite link via the
 *   Telegram Bot API and dispatches it to the customer email (Resend stub).
 */
interface Env {
  STRIPE_WEBHOOK_SECRET?: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHANNEL_ID?: string;
  RESEND_API_KEY?: string;
  MAIL_FROM?: string;
}

const text = (b: string, s = 200) =>
  new Response(b, { status: s, headers: { "content-type": "text/plain; charset=utf-8" } });

/** Constant-time string compare on equal-length hex strings. */
function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Parse `t=...,v1=...` Stripe-Signature header. */
function parseStripeSig(header: string) {
  const out: { t?: string; v1: string[] } = { v1: [] };
  for (const part of header.split(",")) {
    const [k, v] = part.split("=");
    if (k === "t") out.t = v;
    else if (k === "v1") out.v1.push(v);
  }
  return out;
}

async function verifyStripeSignature(payload: string, header: string | null, secret: string): Promise<boolean> {
  if (!header) return false;
  const { t, v1 } = parseStripeSig(header);
  if (!t || v1.length === 0) return false;
  const expected = await hmacSha256Hex(secret, `${t}.${payload}`);
  return v1.some((sig) => timingSafeEqualHex(sig, expected));
}

async function createTelegramInvite(env: Env) {
  const url = `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/createChatInviteLink`;
  const expire_date = Math.floor(Date.now() / 1000) + 24 * 60 * 60;
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      chat_id: env.TELEGRAM_CHANNEL_ID,
      member_limit: 1,
      expire_date,
      name: `inv_${Date.now()}`,
    }),
  });
  const data = (await res.json()) as { ok: boolean; result?: { invite_link: string }; description?: string };
  if (!data.ok || !data.result) throw new Error(`Telegram error: ${data.description ?? res.status}`);
  return data.result.invite_link;
}

/** Edge-compatible email dispatch via Resend. Swap for Postmark/SES as needed. */
async function sendInviteEmail(env: Env, to: string, inviteLink: string, sessionId: string) {
  if (!env.RESEND_API_KEY) {
    console.log("[webhook] RESEND_API_KEY not set — would email", { to, inviteLink, sessionId });
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from: env.MAIL_FROM || "Paige Inner Circle <noreply@paigebueckers.fans>",
      to,
      subject: "Your single-use Telegram invite (24h)",
      html: `
        <div style="font-family:system-ui,sans-serif;max-width:560px;margin:auto;padding:32px;background:#0b0b0f;color:#fafafa">
          <h1 style="font-size:22px;margin:0 0 12px">Welcome to the Inner Circle</h1>
          <p>Your payment <code>${sessionId}</code> was settled.</p>
          <p>Tap the button below to join the private Telegram channel. The link is
          <strong>single-use</strong> and expires in <strong>24 hours</strong>.</p>
          <p style="margin:24px 0">
            <a href="${inviteLink}" style="background:#d4af37;color:#000;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:700">
              Join Private Channel
            </a>
          </p>
          <p style="font-size:12px;color:#999">If the button fails: ${inviteLink}</p>
        </div>`,
    }),
  });
  if (!res.ok) console.error("[webhook] Resend failed", res.status, await res.text());
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  if (!env.STRIPE_WEBHOOK_SECRET) return text("STRIPE_WEBHOOK_SECRET not configured", 500);

  // CRITICAL: read raw body BEFORE JSON.parse for signature verification.
  const raw = await request.text();
  const sigHeader = request.headers.get("stripe-signature");
  const ok = await verifyStripeSignature(raw, sigHeader, env.STRIPE_WEBHOOK_SECRET);
  if (!ok) return text("Invalid signature", 400);

  let event: { type: string; data: { object: Record<string, unknown> } };
  try {
    event = JSON.parse(raw);
  } catch {
    return text("Bad JSON", 400);
  }

  if (event.type !== "checkout.session.completed") {
    return new Response(JSON.stringify({ received: true, ignored: event.type }), {
      headers: { "content-type": "application/json" },
    });
  }

  const session = event.data.object as {
    id: string;
    customer_email?: string;
    customer_details?: { email?: string };
  };
  const email = session.customer_email ?? session.customer_details?.email;
  if (!email) return text("No customer email on session", 200);

  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHANNEL_ID) {
    console.warn("[webhook] Telegram env missing — skipping invite");
    return new Response(JSON.stringify({ received: true, warning: "telegram_not_configured" }), {
      headers: { "content-type": "application/json" },
    });
  }

  try {
    const inviteLink = await createTelegramInvite(env);
    await sendInviteEmail(env, email, inviteLink, session.id);
    return new Response(JSON.stringify({ received: true, dispatched: true }), {
      headers: { "content-type": "application/json" },
    });
  } catch (err) {
    console.error("[webhook] fulfillment failed", err);
    return text(err instanceof Error ? err.message : "Fulfillment error", 500);
  }
};