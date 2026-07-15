import { createFileRoute, Link } from "@tanstack/react-router";
import { LifeBuoy, Mail, Send, ShieldCheck, HelpCircle } from "lucide-react";
import { TopBar } from "@/components/TopBar";
import { Footer } from "@/components/Footer";

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "Support — The Inner Circle" },
      { name: "description", content: "Get help with your membership, payments, or account access." },
      { property: "og:title", content: "Support — The Inner Circle" },
      { property: "og:description", content: "Help center for Inner Circle members." },
    ],
  }),
  component: SupportPage,
});

const faqs = [
  {
    q: "How long does payment verification take?",
    a: "Most receipts are reviewed within 1–6 hours. You'll receive an email at the address you provided once approved.",
  },
  {
    q: "I paid but haven't received an invite link.",
    a: "Check your spam folder for an email from paigebeuckers.fansprotection@gmail.com. If nothing is there after 24h, contact support with your transaction reference.",
  },
  {
    q: "Which payment methods are accepted?",
    a: "PayPal, Venmo, and bank transfer. Card details and recipient information appear inside the checkout flow.",
  },
  {
    q: "Can I upgrade my membership tier later?",
    a: "Yes — contact support with your existing reference and we'll apply credit toward the higher tier.",
  },
];

function SupportPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <TopBar />
      <main className="flex-1 mx-auto max-w-4xl px-5 sm:px-8 py-12 w-full">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-10 w-10 rounded-md bg-accent shadow-glow grid place-items-center">
            <LifeBuoy className="h-5 w-5 text-accent-foreground" />
          </div>
          <div>
            <h1 className="font-display text-3xl tracking-tight">Support</h1>
            <p className="text-sm text-muted-foreground">We're here to help — 24/7.</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 mb-10">
          <a
            href="mailto:paigebeuckers.fansprotection@gmail.com"
            className="rounded-xl border border-border/60 bg-card p-5 hover:border-accent transition"
          >
            <Mail className="h-5 w-5 text-accent mb-2" />
            <div className="font-semibold">Email Support</div>
            <div className="text-xs text-muted-foreground mt-1">paigebeuckers.fansprotection@gmail.com</div>
          </a>
          <a
            href="https://t.me/+cI9JRa_t_eJlZjA0"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-border/60 bg-card p-5 hover:border-accent transition"
          >
            <Send className="h-5 w-5 text-accent mb-2" />
            <div className="font-semibold">Telegram</div>
            <div className="text-xs text-muted-foreground mt-1">Fastest response · members & guests</div>
          </a>
        </div>

        <section className="rounded-xl border border-border/60 bg-card p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <HelpCircle className="h-4 w-4 text-accent" />
            <h2 className="font-display text-xl">Frequently Asked</h2>
          </div>
          <ul className="divide-y divide-border/40">
            {faqs.map((f) => (
              <li key={f.q} className="py-4">
                <div className="font-medium text-foreground">{f.q}</div>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{f.a}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-border/60 bg-card p-6">
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck className="h-4 w-4 text-accent" />
            <h2 className="font-display text-xl">Safety & verification</h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            We will never DM you first asking for payment, gift cards, or account credentials. All official
            communication originates from <strong>paigebeuckers.fansprotection@gmail.com</strong>. Report
            impostors to our support team immediately.
          </p>
          <div className="mt-5">
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-md bg-accent text-accent-foreground hover:bg-accent/90 shadow-glow px-5 h-10 text-xs font-semibold uppercase tracking-[0.25em]"
            >
              Back to home
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}