import {
  Crown,
  Star,
  Gem,
  Diamond,
  Check,
  ShieldCheck,
  Wallet,
  CreditCard,
  Building2,
  Upload,
  Loader2,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useAccess } from "@/state/access";

const tiers = [
  {
    id: "regular",
    name: "Regular",
    price: "$500",
    amount: 500,
    icon: Star,
    blurb: "Your seat at the table. Daily drops + full chat access.",
    perks: [
      "Members-only photo & video feed",
      "Live fan chat room",
      "Personalized digital fan card",
    ],
    highlight: false,
  },
  {
    id: "vvip",
    name: "VVIP",
    price: "$1,000",
    amount: 1000,
    icon: Crown,
    blurb: "Closer access, louder voice. The signature tier.",
    perks: [
      "Everything in Regular",
      "Monthly voice-note from Paige",
      "Priority replies in the chat",
      "Early ticket & merch windows",
    ],
    highlight: false,
  },
  {
    id: "executive",
    name: "Executive",
    price: "$1,850",
    amount: 1850,
    icon: Gem,
    blurb: "For the day-ones who never miss a tipoff.",
    perks: [
      "Everything in VVIP",
      "Signed digital fan card",
      "Quarterly Zoom hangout invite",
      "First dibs on courtside meetups",
    ],
    highlight: true,
  },
  {
    id: "gold",
    name: "Gold Executive",
    price: "$2,500",
    amount: 2500,
    icon: Diamond,
    blurb: "The ultimate inner circle. Closest possible access.",
    perks: [
      "Everything in Executive",
      "1-on-1 video call with Paige",
      "Signed physical fan card mailed",
      "VIP courtside event invites",
    ],
    highlight: false,
  },
];

export function Membership() {
  return (
    <section id="membership" className="relative mx-auto max-w-7xl px-5 sm:px-8 py-20 sm:py-28">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent" />

      <div className="text-center max-w-2xl mx-auto">
        <div className="text-[10px] uppercase tracking-[0.35em] text-accent mb-3">
          Fan Membership Card
        </div>
        <h2 className="font-display text-4xl sm:text-6xl tracking-tight">
          Pick your <span className="text-accent text-glow">card.</span>
        </h2>
        <p className="text-muted-foreground mt-4 text-sm sm:text-base">
          Four tiers. One private circle. Reach out on Telegram to claim your fan card — all
          payments are handled personally for security.
        </p>
      </div>

      <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {tiers.map((t) => {
          const Icon = t.icon;
          return (
            <div
              key={t.name}
              className={`relative rounded-2xl border p-7 flex flex-col ${
                t.highlight
                  ? "border-accent/60 bg-accent/[0.04] shadow-glow"
                  : "border-border/60 bg-card"
              }`}
            >
              {t.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.3em] bg-accent text-accent-foreground px-3 py-1 rounded-full font-semibold shadow-glow whitespace-nowrap">
                  Most Popular
                </div>
              )}
              <div className="flex items-center gap-2.5">
                <div
                  className={`h-9 w-9 rounded-md grid place-items-center ${t.highlight ? "bg-accent text-accent-foreground shadow-glow" : "border border-border/60 text-accent"}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <span className="font-display tracking-[0.2em] text-xs">
                  {t.name.toUpperCase()}
                </span>
              </div>

              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="font-display text-4xl tracking-tight">{t.price}</span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  USD
                </span>
              </div>
              <p className="text-sm text-muted-foreground mt-2">{t.blurb}</p>

              <ul className="mt-6 space-y-2.5 text-sm flex-1">
                {t.perks.map((p) => (
                  <li key={p} className="flex gap-2.5">
                    <Check
                      className={`h-4 w-4 mt-0.5 shrink-0 ${t.highlight ? "text-accent" : "text-foreground/60"}`}
                    />
                    <span className="text-foreground/85">{p}</span>
                  </li>
                ))}
              </ul>

              <ClaimButton
                tier={{ id: t.id, name: t.name, price: t.price, amount: t.amount }}
                highlight={t.highlight}
              />
              <StripeCheckoutButton tierId={t.id} />
            </div>
          );
        })}
      </div>

      {/* Payment methods */}
      <div
        id="pay"
        className="mt-16 rounded-2xl border border-border/60 bg-card overflow-hidden relative"
      >
        <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-accent to-transparent" />
        <div className="grid md:grid-cols-2">
          <div className="p-8 border-b md:border-b-0 md:border-r border-border/60">
            <div className="text-[10px] uppercase tracking-[0.3em] text-accent mb-3">
              How to Claim
            </div>
            <h3 className="font-display text-3xl tracking-tight">Pay. Upload proof. Unlock.</h3>
            <ol className="mt-6 space-y-4 text-sm text-foreground/85">
              <Step
                n={1}
                title="Pick your card tier"
                body="Regular, VVIP, Executive, or Gold Executive."
              />
              <Step
                n={2}
                title="Choose how to pay"
                body="PayPal, Venmo, or Bank Transfer — recipient details shown on screen."
              />
              <Step
                n={3}
                title="Upload your receipt"
                body="Submit proof + sender details. Access unlocks within 24h of verification."
              />
            </ol>
          </div>

          <div className="p-8 space-y-4 bg-secondary/20 flex flex-col justify-center">
            <div className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mb-1">
              Accepted Methods
            </div>
            <MethodRow icon={Wallet} title="PayPal" sub="Friends & Family · USD" />
            <MethodRow icon={CreditCard} title="Venmo" sub="@PaigeCircle · last 4: 1227" />
            <MethodRow icon={Building2} title="Bank Transfer" sub="Chase · ACH or wire" />

            <OpenPaymentButton />
          </div>
        </div>
      </div>
    </section>
  );
}

function Step({ n, title, body }: { n: number; title: string; body: string }) {
  return (
    <li className="flex gap-4">
      <div className="h-7 w-7 shrink-0 rounded-full border border-accent/50 text-accent grid place-items-center font-display text-sm shadow-glow">
        {n}
      </div>
      <div>
        <div className="font-semibold text-foreground">{title}</div>
        <div className="text-muted-foreground text-sm mt-0.5">{body}</div>
      </div>
    </li>
  );
}

function MethodRow({
  icon: Icon,
  title,
  sub,
}: {
  icon: typeof Wallet;
  title: string;
  sub: string;
}) {
  return (
    <div className="rounded-xl border border-accent/40 bg-accent/5 p-3 flex items-center gap-3">
      <div className="h-9 w-9 rounded-md border border-accent/50 text-accent grid place-items-center shadow-glow">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <div className="text-sm font-semibold">{title}</div>
        <div className="text-[11px] text-muted-foreground truncate">{sub}</div>
      </div>
    </div>
  );
}

function ClaimButton({
  tier,
  highlight,
}: {
  tier: { id: string; name: string; price: string; amount: number };
  highlight?: boolean;
}) {
  const { openPayment } = useAccess();
  return (
    <button
      onClick={() => openPayment(tier)}
      className={`mt-7 h-11 rounded-md font-semibold text-xs uppercase tracking-[0.2em] grid place-items-center gap-2 transition-all ${
        highlight
          ? "bg-accent text-accent-foreground hover:bg-accent/90 shadow-glow"
          : "border border-border/60 hover:border-accent/60 hover:text-accent"
      }`}
    >
      <span className="inline-flex items-center gap-2">
        <ShieldCheck className="h-3.5 w-3.5" /> Claim this card
      </span>
    </button>
  );
}

function StripeCheckoutButton({ tierId }: { tierId: string }) {
  const [loading, setLoading] = useState(false);
  const go = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ tier: tierId }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error || "Checkout failed");
      window.location.href = data.url;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Checkout failed");
      setLoading(false);
    }
  };
  return (
    <button
      onClick={go}
      disabled={loading}
      className="mt-2 h-10 rounded-md border border-accent/40 hover:border-accent text-accent hover:bg-accent/10 text-[11px] font-semibold uppercase tracking-[0.2em] inline-flex items-center justify-center gap-2 disabled:opacity-50"
    >
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Zap className="h-3.5 w-3.5" />}
      {loading ? "Redirecting…" : "Pay with card (Stripe)"}
    </button>
  );
}

function OpenPaymentButton() {
  const { openPayment } = useAccess();
  return (
    <button
      onClick={() => openPayment(null)}
      className="mt-2 h-12 rounded-md bg-accent text-accent-foreground hover:bg-accent/90 shadow-glow font-semibold grid place-items-center gap-2"
    >
      <span className="inline-flex items-center gap-2 text-sm uppercase tracking-[0.2em]">
        <Upload className="h-4 w-4" /> Start payment & upload proof
      </span>
    </button>
  );
}
