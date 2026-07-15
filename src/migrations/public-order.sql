
CREATE TABLE public.card_orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  tier_id TEXT NOT NULL,
  tier_name TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  method TEXT NOT NULL,
  sender_name TEXT NOT NULL,
  sender_handle TEXT NOT NULL,
  reference TEXT NOT NULL,
  receipt_path TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  email_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT INSERT ON public.card_orders TO anon, authenticated;
GRANT ALL ON public.card_orders TO service_role;

ALTER TABLE public.card_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit an order"
  ON public.card_orders FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);
