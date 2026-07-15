import { Button } from "@/components/ui/button";
import { ShieldCheck } from "lucide-react";
import heroCourt from "@/assets/hero-court.jpg";
import { useAccess } from "@/state/access";

export function Hero() {
  const { openPayment } = useAccess();
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0">
        <img
          src={heroCourt}
          alt="Paige playmaking on court"
          width={1920}
          height={1080}
          className="h-full w-full object-cover object-center opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/50 to-background" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,var(--background)_85%)]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 pt-20 pb-28 sm:pt-32 sm:pb-44 min-h-[88vh] flex flex-col justify-end">
        <div className="flex items-center gap-3 mb-6">
          <span className="h-px w-10 bg-accent shadow-glow" />
          <span className="text-xs uppercase tracking-[0.35em] text-accent">Members Only · Est. 2026</span>
        </div>

        <h1 className="font-display text-foreground text-[18vw] leading-[0.85] sm:text-[12rem] md:text-[14rem] lg:text-[16rem] tracking-tight">
          THE
          <br />
          <span className="text-glow">INNER</span>
          <br />
          <span className="italic font-light" style={{ fontFamily: "Inter" }}>circle.</span>
        </h1>

        <p className="mt-8 max-w-xl text-base sm:text-lg text-muted-foreground leading-relaxed">
          Step inside the world of Paige — court, culture, conversation.
          A private club for the day ones.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Button
            size="lg"
            onClick={() => openPayment(null)}
            className="bg-accent text-accent-foreground hover:bg-accent/90 shadow-glow font-semibold px-8 h-12 gap-2"
          >
            <ShieldCheck className="h-4 w-4" /> Get a Fan Card
          </Button>
          <a
            href="#membership"
            className="text-sm uppercase tracking-[0.3em] text-foreground/80 hover:text-accent transition-colors border-b border-border pb-1"
          >
            See the cards ↓
          </a>
        </div>
      </div>
    </section>
  );
}