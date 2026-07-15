// Server-only Gmail SMTP helper.
// Uses nodemailer with a Gmail App Password (NOT the account password).
// Generate one at https://myaccount.google.com/apppasswords
import nodemailer from "nodemailer";

export interface SendMailInput {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

let cachedTransport: nodemailer.Transporter | null = null;

function getTransport() {
  if (cachedTransport) return cachedTransport;
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass || pass.startsWith("REPLACE_")) {
    throw new Error(
      "Gmail SMTP not configured. Set GMAIL_USER and GMAIL_APP_PASSWORD environment variables.",
    );
  }
  cachedTransport = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user, pass },
  });
  return cachedTransport;
}

export async function sendMail(input: SendMailInput) {
  const transport = getTransport();
  const from = `"${process.env.MAIL_FROM_NAME || "Paige Bueckers Fans"}" <${process.env.GMAIL_USER}>`;
  const info = await transport.sendMail({
    from,
    to: input.to,
    subject: input.subject,
    text: input.text,
    html: input.html,
  });
  return { messageId: info.messageId, accepted: info.accepted, rejected: info.rejected };
}

export function buildInviteEmail(opts: {
  email: string;
  tierName: string;
  amount: number;
  telegramUrl: string;
  signalUrl: string;
}) {
  const html = `<!doctype html>
<html><body style="margin:0;background:#0a0a14;font-family:Inter,Arial,sans-serif;color:#e5e7eb">
  <div style="max-width:560px;margin:0 auto;padding:32px 24px">
    <h1 style="font-family:'Bebas Neue',Arial;letter-spacing:.2em;color:#fff;font-size:28px;margin:0 0 8px">
      WELCOME TO THE INNER CIRCLE
    </h1>
    <p style="color:#9ca3af;font-size:13px;margin:0 0 24px">Hi ${opts.email}, your membership is approved.</p>
    <div style="background:#111827;border:1px solid #1f2937;border-radius:12px;padding:20px;margin-bottom:24px">
      <div style="font-size:11px;letter-spacing:.25em;text-transform:uppercase;color:#9ca3af">Membership</div>
      <div style="font-size:18px;color:#fff;margin-top:6px">${opts.tierName}</div>
      <div style="font-size:14px;color:#10b981;margin-top:6px">Paid · $${opts.amount.toLocaleString()}</div>
    </div>
    <p style="font-size:14px;line-height:1.6">Tap to join your exclusive channels:</p>
    <p style="margin:16px 0">
      <a href="${opts.telegramUrl}" style="display:inline-block;background:#2563eb;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600;margin-right:8px">Join Telegram</a>
      <a href="${opts.signalUrl}" style="display:inline-block;background:#7c3aed;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600">Join Signal</a>
    </p>
    <p style="font-size:12px;color:#6b7280;margin-top:32px">If you didn't request this, ignore this email.</p>
  </div>
</body></html>`;
  const text = `Welcome to The Inner Circle.\nMembership: ${opts.tierName} ($${opts.amount}).\nTelegram: ${opts.telegramUrl}\nSignal: ${opts.signalUrl}`;
  return { html, text };
}