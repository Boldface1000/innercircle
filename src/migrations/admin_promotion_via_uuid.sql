-- Admin Promotion Script
-- Targets a specific record in the card_orders table by UUID to upgrade its status.

UPDATE public.card_orders
SET status = 'approved'
WHERE id = 'YOUR_UUID_HERE';

-- Verification Query
-- SELECT * FROM public.card_orders WHERE id = 'YOUR_UUID_HERE';
