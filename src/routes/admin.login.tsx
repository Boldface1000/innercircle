import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ShieldCheck, Loader2, AlertCircle, Eye, EyeOff } from "lucide-react";
import { adminLogin } from "@/lib/orders.functions";
import { useAdmin } from "@/state/admin";

export const Route = createFileRoute("/admin/login")({
  head: () => ({ meta: [{ title: "Admin · Inner Circle" }, { name: "robots", content: "noindex" }] }),
  component: AdminLogin,
});

function AdminLogin() {
  const navigate = useNavigate();
  const { setToken } = useAdmin();
  const login = useServerFn(adminLogin);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [showPw, setShowPw] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const { token } = await login({ data: { email, password } });
      setToken(token);
      navigate({ to: "/admin" });
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center px-4 bg-background">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="h-8 w-8 rounded-md bg-accent shadow-glow grid place-items-center">
            <ShieldCheck className="h-4 w-4 text-accent-foreground" />
          </div>
          <span className="font-display text-lg tracking-[0.3em]">ADMIN</span>
        </div>
        <form onSubmit={submit} className="rounded-2xl border border-border/60 bg-card p-6 sm:p-8 shadow-2xl">
          <h1 className="font-display text-2xl tracking-tight">Sign in</h1>
          <p className="text-sm text-muted-foreground mt-1">Authorized personnel only.</p>

          <label className="block mt-6">
            <span className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              className="mt-1.5 w-full h-11 rounded-md bg-secondary/40 border border-border/60 px-3 text-sm focus:outline-none focus:border-accent focus:shadow-glow"
            />
          </label>

          <label className="block mt-4">
            <span className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Password</span>
            <div className="relative mt-1.5">
              <input
                type={showPw ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                className="w-full h-11 rounded-md bg-secondary/40 border border-border/60 pl-3 pr-11 text-sm focus:outline-none focus:border-accent focus:shadow-glow"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                aria-label={showPw ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 grid place-items-center rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary/60"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </label>

          {err && (
            <div className="mt-4 flex items-center gap-2 text-xs text-destructive">
              <AlertCircle className="h-3.5 w-3.5" /> {err}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full h-11 rounded-md bg-accent text-accent-foreground hover:bg-accent/90 shadow-glow text-xs font-semibold uppercase tracking-[0.25em] disabled:opacity-50 inline-flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {loading ? "Signing in" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}