import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Mail, ShieldCheck, Send, ArrowLeft } from "lucide-react";
import { TopBar } from "@/components/TopBar";
import { Footer } from "@/components/Footer";
import { z } from "zod";

const searchSchema = z.object({
  session_id: z.string().optional(),
  tier: z.string().optional(),
  mock: z.string().optional(),
});

export const Route = createFileRoute("/welcome")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Payment confirmed — The Inner Circle" },
      { name: "description", content: "Your payment was successfully settled. Check your inbox for your single-use Telegram invite." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: WelcomePage,
});

function WelcomePage() {
  const { session_id, tier, mock } = Route.useSearch();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <TopBar />

      <main className="relative mx-auto max-w-3xl px-5 sm:px-8 pt-28 pb-20">
        {/* Ambient gold glow */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-20 h-[420px] bg-[radial-gradient(60%_60%_at_50%_0%,hsl(var(--accent)/0.18),transparent_70%)]" />

        <div className="relative rounded-3xl border border-accent/30 bg-card/40 backdrop-blur-xl shadow-2xl p-8 sm:p-12 overflow-hidden">
          <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-accent to-transparent" />

          <div className="flex flex-col items-center text-center">
            <div className="h-16 w-16 rounded-full bg-accent/15 grid place-items-center shadow-glow ring-1 ring-accent/40">
              <Check className="h-8 w-8 text-accent" />
            </div>

            <div className="mt-5 text-[10px] uppercase tracking-[0.35em] text-accent">
              {mock ? "Demo · Payment Simulated" : "Transaction Settled"}
            </div>
            <h1 className="font-display text-4xl sm:text-5xl tracking-tight mt-3">You're in the circle.</h1>
            <p className="mt-4 max-w-lg text-sm sm:text-base text-muted-foreground leading-relaxed">
              Your payment was successfully settled. We've dispatched a
              <span className="text-accent font-semibold"> single-use Telegram invite</span> to the email on file.
              The link is valid for <strong>24 hours</strong>.
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-border/60 bg-secondary/20 p-5 sm:p-6 grid gap-3">
            <Row k="Status" v={<span className="inline-flex items-center gap-1.5 text-accent"><ShieldCheck className="h-3.5 w-3.5" /> Settled</span>} />
            {tier && <Row k="Card" v={tier.toUpperCase()} />}
            <Row
              k="Session ID"
              v={<code className="font-mono text-[11px] sm:text-xs break-all">{session_id ?? "—"}</code>}
            />
          </div>

          <div className="mt-6 rounded-2xl border border-accent/30 bg-accent/[0.05] p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-accent shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-sm">Check your inbox</div>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1 leading-relaxed">
                  Your private Telegram invite was sent to the payment email. Search for
                  <em> "single-use Telegram invite"</em>. Don't forget the spam folder.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/"
              className="h-11 px-6 rounded-md border border-border/60 hover:border-accent/60 hover:text-accent text-xs uppercase tracking-[0.25em] inline-flex items-center justify-center gap-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to home
            </Link>
            <Link
              to="/support"
              className="h-11 px-6 rounded-md bg-accent text-accent-foreground hover:bg-accent/90 shadow-glow text-xs font-semibold uppercase tracking-[0.25em] inline-flex items-center justify-center gap-2"
            >
              <Send className="h-3.5 w-3.5" /> Didn't get the email?
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <span className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground shrink-0">{k}</span>
      <span className="text-foreground/90 text-right min-w-0">{v}</span>
    </div>
  );
}