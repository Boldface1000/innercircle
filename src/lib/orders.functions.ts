import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const TierSchema = z.object({
  id: z.string().min(1).max(40),
  name: z.string().min(1).max(80),
  amount: z.number().min(1).max(1_000_000),
  price: z.string().min(1).max(40),
});

const SubmitOrderInput = z.object({
  email: z.string().email().max(255),
  tier: TierSchema,
  method: z.enum(["paypal", "venmo", "bank"]),
  senderName: z.string().min(1).max(120),
  senderHandle: z.string().min(1).max(160),
  reference: z.string().min(1).max(200),
  receiptPath: z.string().min(1).max(400).nullable(),
});

const AdminLoginInput = z.object({
  email: z.string().email().max(255),
  password: z.string().min(1).max(200),
});

const TokenInput = z.object({ token: z.string().min(1).max(200) });

const SignedUrlInput = z.object({
  token: z.string().min(1).max(200),
  path: z.string().min(1).max(400),
});

const SendEmailInput = z.object({
  token: z.string().min(1).max(200),
  orderId: z.string().uuid(),
});

const UpdateStatusInput = z.object({
  token: z.string().min(1).max(200),
  orderId: z.string().uuid(),
  status: z.enum(["pending", "approved", "rejected"]),
});

export const submitOrder = createServerFn({ method: "POST" })
  .validator((d: unknown) => SubmitOrderInput.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("card_orders")
      .insert({
        email: data.email,
        tier_id: data.tier.id,
        tier_name: data.tier.name,
        amount: data.tier.amount,
        method: data.method,
        sender_name: data.senderName,
        sender_handle: data.senderHandle,
        reference: data.reference,
        receipt_path: data.receiptPath,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { id: row.id };
  });

export const adminLogin = createServerFn({ method: "POST" })
  .validator((d: unknown) => AdminLoginInput.parse(d))
  .handler(async ({ data }) => {
    const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_SESSION_TOKEN } = await import("@/lib/admin.server");
    if (
      data.email.trim().toLowerCase() !== ADMIN_EMAIL.toLowerCase() ||
      data.password !== ADMIN_PASSWORD
    ) {
      // Constant-ish delay to slow brute force
      await new Promise((r) => setTimeout(r, 600));
      throw new Error("Invalid credentials");
    }
    return { token: ADMIN_SESSION_TOKEN };
  });

export const adminListOrders = createServerFn({ method: "POST" })
  .validator((d: unknown) => TokenInput.parse(d))
  .handler(async ({ data }) => {
    const { assertAdminToken } = await import("@/lib/admin.server");
    assertAdminToken(data.token);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("card_orders")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return { orders: rows ?? [] };
  });

export const adminGetReceiptUrl = createServerFn({ method: "POST" })
  .validator((d: unknown) => SignedUrlInput.parse(d))
  .handler(async ({ data }) => {
    const { assertAdminToken } = await import("@/lib/admin.server");
    assertAdminToken(data.token);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: signed, error } = await supabaseAdmin.storage
      .from("receipts")
      .createSignedUrl(data.path, 60 * 10);
    if (error) throw new Error(error.message);
    return { url: signed.signedUrl };
  });

export const adminUpdateStatus = createServerFn({ method: "POST" })
  .validator((d: unknown) => UpdateStatusInput.parse(d))
  .handler(async ({ data }) => {
    const { assertAdminToken } = await import("@/lib/admin.server");
    assertAdminToken(data.token);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("card_orders")
      .update({ status: data.status })
      .eq("id", data.orderId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// Sends an invite email to the buyer's address from
// paigebeuckers.fansprotection@gmail.com once email delivery is configured.
export const adminSendInviteEmail = createServerFn({ method: "POST" })
  .validator((d: unknown) => SendEmailInput.parse(d))
  .handler(async ({ data }) => {
    const { assertAdminToken } = await import("@/lib/admin.server");
    assertAdminToken(data.token);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: order, error } = await supabaseAdmin
      .from("card_orders")
      .select("*")
      .eq("id", data.orderId)
      .single();
    if (error) throw new Error(error.message);
    if (!order) throw new Error("Order not found");

    try {
      const { sendMail, buildInviteEmail } = await import("@/lib/mail.server");
      const { html, text } = buildInviteEmail({
        email: order.email,
        tierName: order.tier_name,
        amount: Number(order.amount),
        telegramUrl: process.env.INVITE_TELEGRAM_URL || "https://t.me/+cI9JRa_t_eJlZjA0",
        signalUrl: process.env.INVITE_SIGNAL_URL || "#",
      });
      await sendMail({
        to: order.email,
        subject: "Your Inner Circle invite — welcome",
        html,
        text,
      });
      await supabaseAdmin
        .from("card_orders")
        .update({ status: "approved", email_sent_at: new Date().toISOString() })
        .eq("id", order.id);
      return { sent: true };
    } catch (e) {
      return { sent: false, reason: e instanceof Error ? e.message : "Send failed" };
    }
  });

// Verify an admin session token is still valid (page-guard endpoint).
export const adminVerifySession = createServerFn({ method: "POST" })
  .validator((d: unknown) => TokenInput.parse(d))
  .handler(async ({ data }) => {
    const { isAdminToken } = await import("@/lib/admin.server");
    return { valid: isAdminToken(data.token) };
  });
