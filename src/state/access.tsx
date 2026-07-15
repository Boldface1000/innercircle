import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type PayMethod = "paypal" | "venmo" | "bank";
export type AccessStatus = "locked" | "pending" | "active";

export interface Tier {
  id: string;
  name: string;
  price: string;
  amount: number;
}

export interface Submission {
  tier: Tier;
  method: PayMethod;
  senderName: string;
  senderHandle: string;
  reference: string;
  receiptName: string;
  submittedAt: number;
}

interface AccessCtx {
  status: AccessStatus;
  submission: Submission | null;
  modalOpen: boolean;
  initialTier: Tier | null;
  openPayment: (tier?: Tier | null) => void;
  closeModal: () => void;
  submit: (s: Omit<Submission, "submittedAt">) => void;
  approve: () => void;
  reset: () => void;
}

const Ctx = createContext<AccessCtx | null>(null);
const KEY = "ic_access_v1";

export function AccessProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AccessStatus>("locked");
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [initialTier, setInitialTier] = useState<Tier | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return;
      const p = JSON.parse(raw) as { status: AccessStatus; submission: Submission | null };
      if (p.status) setStatus(p.status);
      if (p.submission) setSubmission(p.submission);
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ status, submission }));
    } catch {}
  }, [status, submission]);

  const value = useMemo<AccessCtx>(
    () => ({
      status,
      submission,
      modalOpen,
      initialTier,
      openPayment: (tier) => {
        setInitialTier(tier ?? null);
        setModalOpen(true);
      },
      closeModal: () => setModalOpen(false),
      submit: (s) => {
        setSubmission({ ...s, submittedAt: Date.now() });
        setStatus("pending");
      },
      approve: () => setStatus("active"),
      reset: () => {
        setStatus("locked");
        setSubmission(null);
      },
    }),
    [status, submission, modalOpen, initialTier],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAccess() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAccess must be used inside AccessProvider");
  return c;
}
