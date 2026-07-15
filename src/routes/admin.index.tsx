import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  Mail,
  Check,
  X,
  Eye,
  Loader2,
  Clock,
  ShieldCheck,
  Image as ImageIcon,
  Wallet,
  CreditCard,
  Building2,
  AlertCircle,
} from "lucide-react";
import { adminListOrders, adminGetReceiptUrl, adminSendInviteEmail, adminUpdateStatus } from "@/lib/orders.functions";
import { useAdmin } from "@/state/admin";
import { AdminSidebar, AdminMobileBubble } from "@/components/AdminSidebar";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/")({
  head: () => ({ meta: [{ title: "Admin Dashboard · Inner Circle" }, { name: "robots", content: "noindex" }] }),
  component: AdminDashboard,
});

const METHOD_LABEL = { paypal: "PayPal", venmo: "Venmo", bank: "Bank Transfer" } as const;
const METHOD_ICON = { paypal: Wallet, venmo: CreditCard, bank: Building2 } as const;

function AdminDashboard() {
  const navigate = useNavigate();
  const { token, isAuthed } = useAdmin();
  const list = useServerFn(adminListOrders);
  const qc = useQueryClient();

  useEffect(() => {
    if (!isAuthed) navigate({ to: "/admin/login" });
  }, [isAuthed, navigate]);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-orders"],
    enabled: isAuthed,
    refetchInterval: 15_000,
    queryFn: () => list({ data: { token: token! } }),
  });

  const orders = data?.orders ?? [];
  const pendingCount = orders.filter((o) => o.status === "pending").length;

  return (
    <div className="min-h-screen flex bg-background">
      <AdminSidebar pendingCount={pendingCount} />
      <main className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 h-16 px-5 sm:px-8 flex items-center justify-between border-b border-border/60 backdrop-blur-xl bg-background/70">
          <div>
            <h1 className="font-display text-xl sm:text-2xl tracking-tight">Orders</h1>
            <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground mt-0.5">
              {pendingCount} pending · {orders.length} total
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-accent">
            <ShieldCheck className="h-3.5 w-3.5" /> Live
          </div>
        </header>

        <div className="p-5 sm:p-8 pb-32">
          {isLoading && (
            <div className="text-sm text-muted-foreground flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading orders…
            </div>
          )}
          {error && (
            <div className="text-sm text-destructive flex items-center gap-2">
              <AlertCircle className="h-4 w-4" /> {(error as Error).message}
            </div>
          )}

          {!isLoading && orders.length === 0 && (
            <div className="text-center py-20 text-muted-foreground">
              <Clock className="h-8 w-8 mx-auto mb-3 opacity-40" />
              <div className="text-sm">No orders yet. Submissions will appear here in real time.</div>
            </div>
          )}

          <div className="grid gap-3">
            {orders.map((o) => (
              <OrderCard key={o.id} order={o as Order} token={token!} onChange={() => qc.invalidateQueries({ queryKey: ["admin-orders"] })} />
            ))}
          </div>
        </div>
        <AdminMobileBubble pendingCount={pendingCount} />
      </main>
    </div>
  );
}

type Order = {
  id: string;
  email: string;
  tier_id: string;
  tier_name: string;
  amount: number;
  method: "paypal" | "venmo" | "bank";
  sender_name: string;
  sender_handle: string;
  reference: string;
  receipt_path: string | null;
  status: string;
  email_sent_at: string | null;
  created_at: string;
};

function OrderCard({ order, token, onChange }: { order: Order; token: string; onChange: () => void }) {
  const getUrl = useServerFn(adminGetReceiptUrl);
  const sendInvite = useServerFn(adminSendInviteEmail);
  const updateStatus = useServerFn(adminUpdateStatus);

  const [receiptUrl, setReceiptUrl] = useState<string | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);

  const Icon = METHOD_ICON[order.method];

  const sendMut = useMutation({
    mutationFn: () => sendInvite({ data: { token, orderId: order.id } }),
    onSuccess: (r) => {
      if (r.sent) toast.success(`Invite email sent to ${order.email}`);
      else toast.warning(r.reason ?? "Email queued — domain not verified yet.");
      onChange();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Send failed"),
  });

  const statusMut = useMutation({
    mutationFn: (status: "approved" | "rejected") => updateStatus({ data: { token, orderId: order.id, status } }),
    onSuccess: () => onChange(),
    onError: (e) => toast.error(e instanceof Error ? e.message : "Update failed"),
  });

  const openReceipt = async () => {
    if (!order.receipt_path) return;
    setShowReceipt(true);
    if (!receiptUrl) {
      try {
        const { url } = await getUrl({ data: { token, path: order.receipt_path } });
        setReceiptUrl(url);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Could not load receipt");
      }
    }
  };

  return (
    <div className="rounded-xl border border-border/60 bg-card/60 backdrop-blur p-4 sm:p-5">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] uppercase tracking-[0.3em] text-accent">{order.tier_name}</span>
            <span className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">·</span>
            <span className="font-display text-base">${order.amount.toLocaleString()}</span>
            <StatusPill status={order.status} hasEmail={!!order.email_sent_at} />
          </div>
          <div className="mt-1 text-sm font-medium truncate">{order.email}</div>
          <div className="mt-0.5 text-xs text-muted-foreground">
            {new Date(order.created_at).toLocaleString()}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => sendMut.mutate()}
            disabled={sendMut.isPending}
            className="h-9 px-3 rounded-md bg-accent text-accent-foreground hover:bg-accent/90 shadow-glow text-[10px] font-semibold uppercase tracking-[0.25em] inline-flex items-center gap-1.5 disabled:opacity-50"
            title={`Send secure invite to ${order.email}`}
          >
            {sendMut.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Mail className="h-3 w-3" />}
            Send invite
          </button>
          <button
            onClick={() => statusMut.mutate("approved")}
            className="h-9 w-9 grid place-items-center rounded-md border border-border/60 hover:border-accent/60 hover:text-accent"
            title="Approve"
          >
            <Check className="h-4 w-4" />
          </button>
          <button
            onClick={() => statusMut.mutate("rejected")}
            className="h-9 w-9 grid place-items-center rounded-md border border-border/60 hover:border-destructive/60 hover:text-destructive"
            title="Reject"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-4 grid sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
        <KV k="Method" v={
          <span className="inline-flex items-center gap-1.5">
            <Icon className="h-3 w-3 text-accent" /> {METHOD_LABEL[order.method]}
          </span>
        } />
        <KV k="Sender" v={order.sender_name} />
        <KV k="Handle/Account" v={order.sender_handle} />
        <KV k="Reference" v={order.reference} />
      </div>

      <div className="mt-4">
        {order.receipt_path ? (
          <button
            onClick={openReceipt}
            className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-accent hover:underline"
          >
            <Eye className="h-3.5 w-3.5" /> View receipt
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            <ImageIcon className="h-3.5 w-3.5" /> No receipt attached
          </span>
        )}
      </div>

      {showReceipt && order.receipt_path && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-black/85 backdrop-blur p-4" onClick={() => setShowReceipt(false)}>
          <div className="relative max-w-4xl max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setShowReceipt(false)}
              className="absolute -top-12 right-0 h-9 w-9 grid place-items-center rounded-md bg-card border border-border/60 hover:border-accent/60"
            >
              <X className="h-4 w-4" />
            </button>
            {receiptUrl ? (
              /\.pdf($|\?)/i.test(receiptUrl) ? (
                <iframe src={receiptUrl} className="w-[90vw] h-[80vh] rounded-lg border border-border/60 bg-white" />
              ) : (
                <img src={receiptUrl} alt="Receipt" className="max-w-full max-h-[85vh] rounded-lg border border-border/60" />
              )
            ) : (
              <div className="w-[60vw] h-[40vh] grid place-items-center rounded-lg border border-border/60 bg-card">
                <Loader2 className="h-6 w-6 animate-spin text-accent" />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function KV({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground shrink-0">{k}</span>
      <span className="text-foreground/90 text-right truncate">{v}</span>
    </div>
  );
}

function StatusPill({ status, hasEmail }: { status: string; hasEmail: boolean }) {
  const cfg =
    status === "approved"
      ? { label: hasEmail ? "Approved · Sent" : "Approved", cls: "bg-accent/20 text-accent" }
      : status === "rejected"
      ? { label: "Rejected", cls: "bg-destructive/15 text-destructive" }
      : { label: "Pending", cls: "bg-secondary/60 text-foreground/70" };
  return (
    <span className={`text-[9px] uppercase tracking-[0.25em] px-2 py-0.5 rounded-full ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}