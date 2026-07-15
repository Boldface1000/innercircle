import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, Inbox, ShieldCheck, LogOut, ExternalLink } from "lucide-react";
import { useAdmin } from "@/state/admin";

interface Props {
  pendingCount: number;
}

export function AdminSidebar({ pendingCount }: Props) {
  const { setToken } = useAdmin();
  const path = useRouterState({ select: (r) => r.location.pathname });

  const items = [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard, badge: 0 },
    { to: "/admin", label: "Orders", icon: Inbox, badge: pendingCount },
  ];

  return (
    <aside className="hidden lg:flex w-60 shrink-0 flex-col border-r border-border/60 bg-card/40 backdrop-blur-xl h-screen sticky top-0">
      <div className="px-5 h-16 flex items-center gap-2 border-b border-border/60">
        <div className="h-7 w-7 rounded-md bg-accent shadow-glow grid place-items-center">
          <ShieldCheck className="h-3.5 w-3.5 text-accent-foreground" />
        </div>
        <span className="font-display tracking-[0.25em] text-sm">ADMIN</span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {items.map((it) => {
          const active = path === it.to;
          const Icon = it.icon;
          return (
            <Link
              key={it.label}
              to={it.to}
              className={`flex items-center gap-3 px-3 h-10 rounded-md text-sm transition-colors relative ${
                active ? "bg-accent/10 text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-secondary/40"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="flex-1">{it.label}</span>
              {it.badge > 0 && (
                <span className="relative inline-flex">
                  <span className="absolute inset-0 rounded-full bg-accent/60 animate-ping" />
                  <span className="relative inline-flex h-5 min-w-[20px] px-1.5 items-center justify-center rounded-full bg-accent text-accent-foreground text-[10px] font-bold">
                    {it.badge}
                  </span>
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 py-4 border-t border-border/60 space-y-1">
        <Link
          to="/"
          className="flex items-center gap-3 px-3 h-10 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/40"
        >
          <ExternalLink className="h-4 w-4" />
          <span>View site</span>
        </Link>
        <button
          onClick={() => setToken(null)}
          className="w-full flex items-center gap-3 px-3 h-10 rounded-md text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}

export function AdminMobileBubble({ pendingCount }: { pendingCount: number }) {
  const { setToken } = useAdmin();
  return (
    <div className="lg:hidden fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      <div className="flex items-center gap-2 rounded-full bg-card border border-border/60 shadow-2xl px-3 py-2 backdrop-blur-xl">
        <Link
          to="/"
          className="h-9 w-9 grid place-items-center rounded-full hover:bg-secondary/60 text-muted-foreground hover:text-foreground"
          aria-label="View site"
        >
          <ExternalLink className="h-4 w-4" />
        </Link>
        <button
          onClick={() => setToken(null)}
          className="h-9 w-9 grid place-items-center rounded-full hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
          aria-label="Sign out"
        >
          <LogOut className="h-4 w-4" />
        </button>
        <div className="relative h-9 w-9 grid place-items-center rounded-full bg-accent text-accent-foreground shadow-glow">
          <Inbox className="h-4 w-4" />
          {pendingCount > 0 && (
            <>
              <span className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-accent animate-ping" />
              <span className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-accent ring-2 ring-card" />
            </>
          )}
        </div>
      </div>
    </div>
  );
}