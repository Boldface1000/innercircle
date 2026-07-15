import { Heart, MessageCircle, Bookmark } from "lucide-react";
import { LockedOverlay } from "./LockedOverlay";
import { useAccess } from "@/state/access";

const posts = [
  { name: "Paige", time: "2h", body: "Court was hitting different tonight. Recovery + film, then live in chat at 9pm CT.", likes: 1284, cover: "from-blue-900/40 to-indigo-900/30" },
  { name: "Paige", time: "6h", body: "New chess puzzle drop — first member to solve gets a signed jersey. 🧩", likes: 942, cover: "from-cyan-900/40 to-blue-950/40" },
  { name: "Paige", time: "1d", body: "Tunnel fits this week courtesy of the design team. Drop coming Friday for the circle only.", likes: 2107, cover: "from-violet-900/30 to-blue-900/30" },
];

export function PremiumFeed() {
  const { status } = useAccess();
  return (
    <section id="feed" className="relative mx-auto max-w-7xl px-5 sm:px-8 py-24">
      <div className="flex items-end justify-between flex-wrap gap-6 mb-10">
        <div>
          <div className="text-xs uppercase tracking-[0.35em] text-accent mb-3">The Feed</div>
          <h2 className="font-display text-5xl sm:text-6xl tracking-tight">Members-only drops.</h2>
        </div>
      </div>

      <div className="relative rounded-2xl overflow-hidden border border-border/40 bg-card/40 min-h-[640px]">
        <div className={`grid md:grid-cols-3 gap-px bg-border/30 ${status !== "active" ? "pointer-events-none select-none" : ""}`}>
          {posts.map((p, i) => (
            <article key={i} className="relative bg-card p-6">
              <div className={`aspect-[4/3] rounded-lg bg-gradient-to-br ${p.cover} mb-4 border border-border/30`} />
              <div className="flex items-center gap-2 mb-2">
                <div className="h-7 w-7 rounded-full bg-accent shadow-glow" />
                <div className="text-sm font-semibold">{p.name}</div>
                <div className="text-xs text-muted-foreground">· {p.time}</div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">{p.body}</p>
              <div className="mt-4 flex items-center gap-5 text-muted-foreground">
                <span className="flex items-center gap-1 text-xs"><Heart className="h-3.5 w-3.5" /> {p.likes}</span>
                <span className="flex items-center gap-1 text-xs"><MessageCircle className="h-3.5 w-3.5" /> 128</span>
                <Bookmark className="h-3.5 w-3.5 ml-auto" />
              </div>
            </article>
          ))}
        </div>
        <LockedOverlay title="The feed is locked" body="Claim a fan card to view daily member drops, photos, and videos from Paige." />
      </div>
    </section>
  );
}