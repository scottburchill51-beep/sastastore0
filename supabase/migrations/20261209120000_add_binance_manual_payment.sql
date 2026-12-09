-- Binance manual payment only. PKR remains the trusted order currency.
DO $func$
DECLARE
  v_definition text;
BEGIN
  SELECT pg_get_functiondef('public.place_store_order_once(text,text,text,text,text,uuid)'::regprocedure)
    INTO v_definition;
  v_definition := replace(
    v_definition,
    $$'sadapay',
       'bank_transfer'$$,
    $$'sadapay',
       'bank_transfer',
       'binance'$$
  );
  IF position('binance' in v_definition) = 0 THEN
    RAISE EXCEPTION 'Could not update place_store_order_once payment validation';
  END IF;
  EXECUTE v_definition;

  SELECT pg_get_functiondef('public.place_store_basket_order_once(jsonb,text,text,text,text,uuid)'::regprocedure)
    INTO v_definition;
  v_definition := replace(
    v_definition,
    $$('sadapay', 'bank_transfer')$$,
    $$('sadapay', 'bank_transfer', 'binance')$$
  );
  IF position('binance' in v_definition) = 0 THEN
    RAISE EXCEPTION 'Could not update place_store_basket_order_once payment validation';
  END IF;
  EXECUTE v_definition;
END $func$;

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
