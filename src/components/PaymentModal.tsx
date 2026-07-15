import { useEffect, useRef, useState } from "react";
import { X, Upload, Check, Copy, CreditCard, Building2, Wallet, ShieldCheck, Mail, Loader2 } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { useAccess, type PayMethod, type Tier } from "@/state/access";
import { submitOrder } from "@/lib/orders.functions";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const TIERS: Tier[] = [
  { id: "regular", name: "Regular", price: "$500", amount: 500 },
  { id: "vvip", name: "VVIP", price: "$1,000", amount: 1000 },
  { id: "executive", name: "Executive", price: "$1,850", amount: 1850 },
  { id: "gold", name: "Gold Executive", price: "$2,500", amount: 2500 },
];

const METHOD_DETAILS: Record<PayMethod, {
  label: string;
  icon: typeof Wallet;
  recipient: { label: string; value: string }[];
  proofHint: string;
  handleLabel: string;
  handlePlaceholder: string;
  refLabel: string;
  refPlaceholder: string;
}> = {
  paypal: {
    label: "PayPal",
    icon: Wallet,
    recipient: [
      { label: "PayPal Email", value: "paige.innercircle@proton.me" },
      { label: "Send as", value: "Friends & Family (USD)" },
    ],
    proofHint: "Upload the PayPal receipt screenshot — must show recipient email, amount, and transaction ID.",
    handleLabel: "Your PayPal Email",
    handlePlaceholder: "you@email.com",
    refLabel: "PayPal Transaction ID",
    refPlaceholder: "e.g. 8XK12345CD678901E",
  },
  venmo: {
    label: "Venmo",
    icon: CreditCard,
    recipient: [
      { label: "Venmo Handle", value: "@PaigeCircle" },
      { label: "Last 4 (verify)", value: "1227" },
    ],
    proofHint: "Upload the Venmo confirmation screen — must show @PaigeCircle, the amount, and the date.",
    handleLabel: "Your Venmo Handle",
    handlePlaceholder: "@yourhandle",
    refLabel: "Venmo Note / Reference",
    refPlaceholder: "Note used on payment",
  },
  bank: {
    label: "Bank Transfer",
    icon: Building2,
    recipient: [
      { label: "Bank", value: "Chase Bank" },
      { label: "Account Name", value: "Paige Inner Circle LLC" },
      { label: "Routing", value: "021000021" },
      { label: "Account #", value: "******4412" },
    ],
    proofHint: "Upload a clear photo or PDF of the wire/ACH confirmation — must show recipient name, amount, and confirmation number.",
    handleLabel: "Sender Bank Name",
    handlePlaceholder: "e.g. Bank of America",
    refLabel: "Wire/ACH Confirmation #",
    refPlaceholder: "Confirmation or reference number",
  },
};

export function PaymentModal() {
  const { modalOpen, closeModal, initialTier, submit, status, submission, approve, reset } = useAccess();

  const [step, setStep] = useState<"tier" | "method" | "form" | "done">("tier");
  const [tier, setTier] = useState<Tier | null>(null);
  const [method, setMethod] = useState<PayMethod>("paypal");
  const [email, setEmail] = useState("");
  const [senderName, setSenderName] = useState("");
  const [senderHandle, setSenderHandle] = useState("");
  const [reference, setReference] = useState("");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const submitOrderFn = useServerFn(submitOrder);

  useEffect(() => {
    if (!modalOpen) return;
    if (status === "pending" || status === "active") {
      setStep("done");
      return;
    }
    if (initialTier) {
      setTier(initialTier);
      setStep("method");
    } else {
      setTier(null);
      setStep("tier");
    }
    setEmail("");
    setSenderName("");
    setSenderHandle("");
    setReference("");
    setReceipt(null);
  }, [modalOpen, initialTier, status]);

  if (!modalOpen) return null;

  const md = METHOD_DETAILS[method];
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const canSubmit = !!(tier && emailValid && senderName.trim() && senderHandle.trim() && reference.trim() && receipt);

  const doSubmit = async () => {
    if (!canSubmit || !tier || !receipt) return;
    setSubmitting(true);
    try {
      // Upload receipt to private storage bucket
      const ext = receipt.name.split(".").pop()?.toLowerCase() || "bin";
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const up = await supabase.storage.from("receipts").upload(path, receipt, {
        cacheControl: "3600",
        upsert: false,
        contentType: receipt.type || undefined,
      });
      if (up.error) throw new Error(up.error.message);

      await submitOrderFn({
        data: {
          email: email.trim(),
          tier,
          method,
          senderName: senderName.trim(),
          senderHandle: senderHandle.trim(),
          reference: reference.trim(),
          receiptPath: path,
        },
      });

      submit({
        tier,
        method,
        senderName: senderName.trim(),
        senderHandle: senderHandle.trim(),
        reference: reference.trim(),
        receiptName: receipt.name,
      });
      setStep("done");
      toast.success("Submitted! You'll receive your invite email after verification.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-6 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-2xl max-h-[95vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-border/60 bg-card shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-border/60 bg-card/95 backdrop-blur">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-accent" />
            <span className="text-xs uppercase tracking-[0.3em] text-accent">Secure Checkout</span>
          </div>
          <button onClick={closeModal} className="h-8 w-8 grid place-items-center rounded-md hover:bg-secondary/60">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          {/* Steps indicator */}
          {step !== "done" && (
            <div className="flex items-center gap-2 mb-6 text-[10px] uppercase tracking-[0.25em]">
              <StepDot active={step === "tier"} done={step !== "tier"} n="1" label="Card" />
              <Line />
              <StepDot active={step === "method"} done={step === "form"} n="2" label="Method" />
              <Line />
              <StepDot active={step === "form"} done={false} n="3" label="Proof" />
            </div>
          )}

          {step === "tier" && (
            <div>
              <h3 className="font-display text-2xl sm:text-3xl tracking-tight">Pick your fan card</h3>
              <p className="text-sm text-muted-foreground mt-1">Select a tier to continue to payment.</p>
              <div className="mt-6 grid sm:grid-cols-2 gap-3">
                {TIERS.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => { setTier(t); setStep("method"); }}
                    className="text-left rounded-xl border border-border/60 hover:border-accent/60 hover:shadow-glow p-4 transition-all"
                  >
                    <div className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">{t.name}</div>
                    <div className="font-display text-2xl mt-1">{t.price}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === "method" && tier && (
            <div>
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <h3 className="font-display text-2xl sm:text-3xl tracking-tight">Choose payment method</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {tier.name} · <span className="text-foreground font-semibold">{tier.price}</span>
                  </p>
                </div>
                <button onClick={() => setStep("tier")} className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground hover:text-accent">
                  Change tier
                </button>
              </div>

              <div className="mt-6 grid sm:grid-cols-3 gap-3">
                {(["paypal","venmo","bank"] as PayMethod[]).map((m) => {
                  const Icon = METHOD_DETAILS[m].icon;
                  const selected = method === m;
                  return (
                    <button
                      key={m}
                      onClick={() => setMethod(m)}
                      className={`rounded-xl border p-4 text-left transition-all ${
                        selected ? "border-accent shadow-glow bg-accent/[0.04]" : "border-border/60 hover:border-accent/40"
                      }`}
                    >
                      <Icon className={`h-5 w-5 ${selected ? "text-accent" : "text-foreground/70"}`} />
                      <div className="mt-3 text-sm font-semibold">{METHOD_DETAILS[m].label}</div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 rounded-xl border border-accent/40 bg-accent/[0.04] p-5">
                <div className="text-[10px] uppercase tracking-[0.3em] text-accent mb-3">Send {tier.price} via {md.label}</div>
                <div className="space-y-2">
                  {md.recipient.map((r) => (
                    <RecipientRow key={r.label} label={r.label} value={r.value} />
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-4 leading-relaxed">
                  After sending, continue to upload your proof of payment. Access unlocks within 24h of verification.
                </p>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setStep("form")}
                  className="h-11 px-6 rounded-md bg-accent text-accent-foreground hover:bg-accent/90 shadow-glow text-xs font-semibold uppercase tracking-[0.25em]"
                >
                  I've sent payment →
                </button>
              </div>
            </div>
          )}

          {step === "form" && tier && (
            <div>
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <h3 className="font-display text-2xl sm:text-3xl tracking-tight">Upload proof of payment</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {tier.name} · {tier.price} · via <span className="text-foreground font-semibold">{md.label}</span>
                  </p>
                </div>
                <button onClick={() => setStep("method")} className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground hover:text-accent">
                  Change method
                </button>
              </div>

              <div className="mt-6 grid sm:grid-cols-2 gap-4">
                <Field label="Email for your invite" full>
                  <div className="relative">
                    <Mail className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-accent" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      maxLength={255}
                      placeholder="you@email.com"
                      className="w-full h-11 rounded-md bg-secondary/40 border border-border/60 pl-9 pr-3 text-sm focus:outline-none focus:border-accent focus:shadow-glow"
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-muted-foreground leading-relaxed">
                    After approval, you'll receive an exclusive email from{" "}
                    <span className="text-accent font-semibold">paigebeuckers.fansprotection@gmail.com</span> with your private
                    invite links to the Telegram & Signal channels.
                  </p>
                </Field>
                <Field label="Full Name (Sender)">
                  <input
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    maxLength={100}
                    placeholder="Jane Doe"
                    className="w-full h-11 rounded-md bg-secondary/40 border border-border/60 px-3 text-sm focus:outline-none focus:border-accent focus:shadow-glow"
                  />
                </Field>
                <Field label={md.handleLabel}>
                  <input
                    value={senderHandle}
                    onChange={(e) => setSenderHandle(e.target.value)}
                    maxLength={120}
                    placeholder={md.handlePlaceholder}
                    className="w-full h-11 rounded-md bg-secondary/40 border border-border/60 px-3 text-sm focus:outline-none focus:border-accent focus:shadow-glow"
                  />
                </Field>
                <Field label={md.refLabel} full>
                  <input
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    maxLength={120}
                    placeholder={md.refPlaceholder}
                    className="w-full h-11 rounded-md bg-secondary/40 border border-border/60 px-3 text-sm focus:outline-none focus:border-accent focus:shadow-glow"
                  />
                </Field>
              </div>

              <div className="mt-5">
                <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground mb-2">Receipt / Screenshot</div>
                <div className="rounded-xl border border-dashed border-border/80 hover:border-accent/60 p-6 text-center transition-colors">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*,application/pdf"
                    className="hidden"
                    onChange={(e) => setReceipt(e.target.files?.[0] ?? null)}
                  />
                  {receipt ? (
                    <div className="flex items-center justify-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-accent" />
                      <span className="font-medium truncate max-w-[220px]">{receipt.name}</span>
                      <button onClick={() => fileRef.current?.click()} className="text-[10px] uppercase tracking-[0.25em] text-accent ml-2 hover:underline">
                        Replace
                      </button>
                    </div>
                  ) : (
                    <button onClick={() => fileRef.current?.click()} className="inline-flex flex-col items-center gap-2 text-sm">
                      <Upload className="h-5 w-5 text-accent" />
                      <span className="text-foreground">Click to upload receipt</span>
                      <span className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">PNG · JPG · PDF · up to 10MB</span>
                    </button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-3 leading-relaxed">{md.proofHint}</p>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3">
                <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">All fields required</p>
                <button
                  onClick={doSubmit}
                  disabled={!canSubmit || submitting}
                  className="h-11 px-6 rounded-md bg-accent text-accent-foreground hover:bg-accent/90 shadow-glow text-xs font-semibold uppercase tracking-[0.25em] disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed inline-flex items-center gap-2"
                >
                  {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Submit for review
                </button>
              </div>
            </div>
          )}

          {step === "done" && (
            <div className="text-center py-6">
              <div className="mx-auto h-14 w-14 rounded-full bg-accent/15 grid place-items-center shadow-glow">
                {status === "active" ? <Check className="h-6 w-6 text-accent" /> : <ShieldCheck className="h-6 w-6 text-accent" />}
              </div>
              <h3 className="font-display text-2xl sm:text-3xl tracking-tight mt-4">
                {status === "active" ? "You're in." : "Payment submitted"}
              </h3>
              <p className="text-sm text-muted-foreground mt-2 max-w-sm mx-auto leading-relaxed">
                {status === "active"
                  ? "Welcome to the circle. Feed and chat are unlocked."
                  : "Your proof is in review. You'll be unlocked within 24h once verified."}
              </p>

              {submission && (
                <div className="mt-5 mx-auto max-w-sm rounded-xl border border-border/60 bg-secondary/20 p-4 text-left text-xs space-y-1.5">
                  <Row k="Tier" v={`${submission.tier.name} (${submission.tier.price})`} />
                  <Row k="Method" v={METHOD_DETAILS[submission.method].label} />
                  <Row k="Sender" v={submission.senderName} />
                  <Row k="Reference" v={submission.reference} />
                  <Row k="Receipt" v={submission.receiptName} />
                </div>
              )}

              <div className="mt-6 flex flex-col sm:flex-row gap-2 justify-center">
                <button
                  onClick={closeModal}
                  className="h-11 px-6 rounded-md border border-border/60 hover:border-accent/60 hover:text-accent text-xs uppercase tracking-[0.25em]"
                >
                  Close
                </button>
                {status === "pending" && (
                  <button
                    onClick={approve}
                    className="h-11 px-6 rounded-md bg-accent text-accent-foreground hover:bg-accent/90 shadow-glow text-xs font-semibold uppercase tracking-[0.25em]"
                  >
                    Demo: simulate approval
                  </button>
                )}
                {status === "active" && (
                  <button
                    onClick={() => { reset(); closeModal(); }}
                    className="h-11 px-6 rounded-md border border-border/60 hover:border-destructive/60 hover:text-destructive text-xs uppercase tracking-[0.25em]"
                  >
                    Reset demo
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <label className={`block ${full ? "sm:col-span-2" : ""}`}>
      <span className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground shrink-0">{k}</span>
      <span className="text-foreground/90 text-right truncate">{v}</span>
    </div>
  );
}

function StepDot({ active, done, n, label }: { active: boolean; done: boolean; n: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`h-6 w-6 rounded-full grid place-items-center text-[10px] font-bold ${
        active ? "bg-accent text-accent-foreground shadow-glow" : done ? "bg-accent/30 text-accent" : "bg-secondary text-muted-foreground"
      }`}>
        {done ? <Check className="h-3 w-3" /> : n}
      </div>
      <span className={active ? "text-foreground" : "text-muted-foreground"}>{label}</span>
    </div>
  );
}

function Line() {
  return <div className="h-px flex-1 bg-border/60" />;
}

function RecipientRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard?.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch {}
  };
  return (
    <div className="flex items-center justify-between gap-3 rounded-md bg-background/40 px-3 py-2 border border-border/40">
      <div className="min-w-0">
        <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">{label}</div>
        <div className="font-mono text-sm text-foreground truncate">{value}</div>
      </div>
      <button onClick={copy} className="shrink-0 inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.25em] px-2 py-1.5 rounded-md border border-border/60 hover:border-accent/60 hover:text-accent">
        <Copy className="h-3 w-3" /> {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
