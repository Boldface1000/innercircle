import athlete from "@/assets/card-athlete.jpg";
import gamer from "@/assets/card-gamer.jpg";
import arena from "@/assets/card-arena.jpg";

const cards = [
  {
    tag: "01 · The Athlete",
    title: "Behind the Tunnel",
    body: "Exclusive BTS access to training, travel, and lifestyle.",
    img: athlete,
  },
  {
    tag: "02 · The Gamer",
    title: "After Hours",
    body: "Direct community access. Live streams, casual gaming, and interactive hangouts.",
    img: gamer,
  },
  {
    tag: "03 · The Day Ones",
    title: "Section P",
    body: "First dibs on custom merchandise drops and premium member perks.",
    img: arena,
  },
];

export function GridGallery() {
  return (
    <section id="circle" className="relative mx-auto max-w-7xl px-5 sm:px-8 py-24 sm:py-32">
      <div className="flex items-end justify-between flex-wrap gap-6 mb-14">
        <div>
          <div className="text-xs uppercase tracking-[0.35em] text-accent mb-3">What's Inside</div>
          <h2 className="font-display text-5xl sm:text-7xl tracking-tight">Three sides. One circle.</h2>
        </div>
        <p className="max-w-sm text-sm text-muted-foreground">
          Every membership unlocks every chapter. Live the duality.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {cards.map((c) => (
          <article
            key={c.tag}
            className="group relative overflow-hidden rounded-2xl border border-border/50 bg-card aspect-[4/5] hover-scale"
          >
            <img
              src={c.img}
              alt={c.title}
              loading="lazy"
              width={900}
              height={1152}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6">
              <div className="text-[10px] uppercase tracking-[0.35em] text-accent mb-2">{c.tag}</div>
              <h3 className="font-display text-3xl mb-2">{c.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{c.body}</p>
            </div>
            <div className="absolute top-4 right-4 h-2 w-2 rounded-full bg-accent shadow-glow-strong animate-pulse-glow" />
          </article>
        ))}
      </div>
    </section>
  );
}