import { Link } from "@tanstack/react-router";
import { Sparkles, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/state/access";

export function TopBar() {
  const { openPayment, status } = useAccess();
  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/60 border-b border-border/60">
      <div className="mx-auto max-w-7xl flex items-center justify-between px-5 sm:px-8 h-16">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="h-7 w-7 rounded-md bg-accent shadow-glow grid place-items-center">
            <Sparkles className="h-3.5 w-3.5 text-accent-foreground" />
          </div>
          <span className="font-display text-lg tracking-[0.25em] text-foreground">
            INNER CIRCLE
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <a href="#circle" className="hover:text-foreground transition-colors">
            The Circle
          </a>
          <a href="#membership" className="hover:text-foreground transition-colors">
            Cards
          </a>
          <a href="#feed" className="hover:text-foreground transition-colors">
            Feed
          </a>
          <a href="#chat" className="hover:text-foreground transition-colors">
            Chat
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => openPayment(null)}
            className="bg-accent text-accent-foreground hover:bg-accent/90 shadow-glow font-semibold px-5 gap-2"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {status === "active" ? "Member" : status === "pending" ? "In Review" : "Get Access"}
          </Button>
        </div>
      </div>
    </header>
  );
}
