import { Lock, ShieldCheck, Clock } from "lucide-react";
import { useAccess } from "@/state/access";

export function LockedOverlay({ title, body }: { title: string; body: string }) {
  const { status, openPayment } = useAccess();
  if (status === "active") return null;

  const pending = status === "pending";

  return (
    <div className="absolute inset-0 z-20 grid place-items-center p-6">
      <div className="absolute inset-0 bg-background/70 backdrop-blur-xl" />
      <div className="relative max-w-md w-full text-center rounded-2xl border border-accent/40 bg-card/95 shadow-glow-strong p-8">
        <div className="mx-auto h-12 w-12 rounded-full bg-accent/15 grid place-items-center shadow-glow">
          {pending ? <Clock className="h-5 w-5 text-accent" /> : <Lock className="h-5 w-5 text-accent" />}
        </div>
        <div className="text-[10px] uppercase tracking-[0.3em] text-accent mt-4">
          {pending ? "Awaiting Verification" : "Members Only"}
        </div>
        <h3 className="font-display text-2xl sm:text-3xl tracking-tight mt-2">
          {pending ? "Proof is in review" : title}
        </h3>
        <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
          {pending ? "We're verifying your payment. You'll unlock automatically once approved." : body}
        </p>
        <button
          onClick={() => openPayment(null)}
          className="mt-6 h-11 px-6 rounded-md bg-accent text-accent-foreground hover:bg-accent/90 shadow-glow text-xs font-semibold uppercase tracking-[0.25em] inline-flex items-center gap-2"
        >
          <ShieldCheck className="h-4 w-4" />
          {pending ? "View submission" : "Unlock with a fan card"}
        </button>
      </div>
    </div>
  );
}
