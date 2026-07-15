import { useState, useEffect, useRef } from "react";
import { BadgeCheck, Send, Hash } from "lucide-react";
import { LockedOverlay } from "./LockedOverlay";
import { useAccess } from "@/state/access";

interface Msg {
  id: string;
  name: string;
  verified?: boolean;
  time: string;
  body: string;
  color: string;
}

const seed: Msg[] = [
  { id: "1", name: "marcus_22", time: "8:41 PM", body: "BRO that step-back was unreal tonight 😤", color: "text-orange-300" },
  { id: "2", name: "rai.hoops", time: "8:42 PM", body: "Section P was LOUD. you heard us?", color: "text-emerald-300" },
  { id: "3", name: "Paige", verified: true, time: "8:44 PM", body: "Y'all are the reason. Section P stand up 🙌", color: "text-foreground" },
  { id: "4", name: "jordan.fan", time: "8:45 PM", body: "When's the next merch drop??", color: "text-pink-300" },
  { id: "5", name: "Paige", verified: true, time: "8:46 PM", body: "Friday 10am CT. Circle gets it first.", color: "text-foreground" },
  { id: "6", name: "alex.day1", time: "8:47 PM", body: "🔥🔥🔥", color: "text-amber-300" },
];

export function ChatPanel() {
  const { status } = useAccess();
  const [messages, setMessages] = useState<Msg[]>(seed);
  const [draft, setDraft] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const MAX = 240;

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages.length]);

  const send = () => {
    if (!draft.trim() || cooldown > 0) return;
    setMessages((m) => [
      ...m,
      { id: String(Date.now()), name: "you", time: "now", body: draft.trim(), color: "text-accent" },
    ]);
    setDraft("");
    setCooldown(5);
  };

  return (
    <section id="chat" className="relative mx-auto max-w-7xl px-5 sm:px-8 pb-32">
      <div className="flex items-end justify-between flex-wrap gap-6 mb-10">
        <div>
          <div className="text-xs uppercase tracking-[0.35em] text-accent mb-3">Live</div>
          <h2 className="font-display text-5xl sm:text-6xl tracking-tight">The Group Chat.</h2>
        </div>
      </div>

      <div className="relative grid md:grid-cols-[220px_1fr] rounded-2xl border border-border/60 overflow-hidden bg-card min-h-[560px]">
        {status !== "active" && (
          <LockedOverlay title="The chat is locked" body="Members get live chat with Paige and the inner circle. Claim a card to join in." />
        )}
        {/* Sidebar */}
        <aside className="bg-sidebar border-r border-border/60 p-4">
          <div className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mb-3">Channels</div>
          <nav className="space-y-1 text-sm">
            <ChannelLink name="inner-circle" active />
            <ChannelLink name="game-night" />
            <ChannelLink name="merch-drops" />
            <ChannelLink name="court-watch" />
          </nav>
          <div className="mt-6 text-[10px] uppercase tracking-[0.3em] text-muted-foreground mb-3">Online · 1,284</div>
          <ul className="space-y-2 text-xs">
            <li className="flex items-center gap-2"><Dot /> <span className="text-foreground">Paige</span><BadgeCheck className="h-3 w-3 text-accent" /></li>
            <li className="flex items-center gap-2"><Dot /> marcus_22</li>
            <li className="flex items-center gap-2"><Dot /> rai.hoops</li>
            <li className="flex items-center gap-2"><Dot /> jordan.fan</li>
          </ul>
        </aside>

        {/* Channel */}
        <div className="flex flex-col">
          <div className="h-12 px-5 border-b border-border/60 flex items-center gap-2 text-sm">
            <Hash className="h-4 w-4 text-muted-foreground" />
            <span className="font-semibold">inner-circle</span>
            <span className="text-xs text-muted-foreground ml-2">— say hi to the day ones.</span>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4 max-h-[420px]">
            {messages.map((m) => (
              <div key={m.id} className="flex gap-3">
                <div className={`h-9 w-9 rounded-full grid place-items-center text-xs font-bold shrink-0 ${
                  m.verified ? "bg-accent text-accent-foreground shadow-glow-strong animate-pulse-glow" : "bg-secondary text-foreground"
                }`}>
                  {m.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className={`font-semibold text-sm ${m.color}`}>{m.name}</span>
                    {m.verified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-accent/15 text-accent px-1.5 py-0.5 text-[10px] uppercase tracking-wider shadow-glow">
                        <BadgeCheck className="h-3 w-3" /> Verified
                      </span>
                    )}
                    <span className="text-[10px] text-muted-foreground">{m.time}</span>
                  </div>
                  <p className="text-sm text-foreground/90 mt-0.5 leading-relaxed">{m.body}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-border/60 p-4">
            <div className="flex items-end gap-2">
              <div className="flex-1 relative">
                <input
                  value={draft}
                  maxLength={MAX}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && send()}
                  placeholder="Message #inner-circle"
                  className="w-full h-11 rounded-md bg-secondary/40 border border-border/60 px-3 pr-16 text-sm focus:outline-none focus:border-accent focus:shadow-glow disabled:opacity-60"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground font-mono">
                  {draft.length}/{MAX}
                </span>
              </div>
              <button
                onClick={send}
                disabled={!draft.trim() || cooldown > 0}
                className="h-11 w-11 grid place-items-center rounded-md bg-accent text-accent-foreground shadow-glow disabled:opacity-40 disabled:shadow-none"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              {cooldown > 0 ? (
                <span className="text-accent">Cooldown — {cooldown}s</span>
              ) : (
                <>5-second throttle between messages to keep the chat clean.</>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ChannelLink({ name, active }: { name: string; active?: boolean }) {
  return (
    <a
      className={`flex items-center gap-2 rounded-md px-2 py-1.5 cursor-pointer ${
        active ? "bg-accent/10 text-foreground" : "text-muted-foreground hover:bg-secondary/40 hover:text-foreground"
      }`}
    >
      <Hash className="h-3.5 w-3.5" />
      {name}
    </a>
  );
}

function Dot() {
  return <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-glow-strong" />;
}