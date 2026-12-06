-- Fix basket checkout RPC: the RETURNS TABLE output column tracking_id
-- conflicts with an unqualified INSERT ... RETURNING tracking_id reference.
-- Alias the INSERT target and qualify both returned columns.
DO $migration$
DECLARE
  v_definition text;
BEGIN
  SELECT pg_get_functiondef(
    'public.place_store_basket_order_once(jsonb,text,text,text,text,uuid)'::regprocedure
  )
  INTO v_definition;

  IF position('INSERT INTO public.store_orders (' IN v_definition) = 0
     OR position('RETURNING id, tracking_id' IN v_definition) = 0 THEN
    RAISE EXCEPTION
      'Expected basket checkout function definition was not found; review the migration before applying.';
  END IF;

  v_definition := replace(
    v_definition,
    'INSERT INTO public.store_orders (',
    'INSERT INTO public.store_orders AS inserted_order ('
  );

  v_definition := replace(
    v_definition,
    'RETURNING id, tracking_id',
    'RETURNING inserted_order.id, inserted_order.tracking_id'
  );

  EXECUTE v_definition;
END;
$migration$;
