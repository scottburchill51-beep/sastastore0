-- Allow Binance Pay as a recorded store order payment method.
-- Apply only when promoting the reviewed preview to production.
ALTER TABLE public.store_orders
  DROP CONSTRAINT IF EXISTS store_orders_payment_method_check;

ALTER TABLE public.store_orders
  ADD CONSTRAINT store_orders_payment_method_check
  CHECK (payment_method = ANY (ARRAY[
    'sadapay'::text,
    'bank_transfer'::text,
    'jazzcash'::text,
    'easypaisa'::text,
    'binance'::text
  ]));
