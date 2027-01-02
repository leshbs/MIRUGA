begin;
do $$ begin perform set_config('request.jwt.claim.sub',(select user_id::text from public.memberships where role='owner' limit 1),true); end $$;
set local role authenticated;
do $$
declare b uuid; partner uuid; product uuid; run uuid; r jsonb;
begin
 select business_id into b from public.memberships where user_id=auth.uid() and role='owner';
 select s.partner_id,s.product_id into partner,product from public.stock_balances s where s.business_id=b and s.partner_id is not null and s.quantity=5 limit 1;
 if b is null or partner is null then raise exception 'Demo data inaccessible under RLS'; end if;
 run:=public.agent_start(b); r:=public.make_restock_draft(b,partner,product,run);
 if r->>'status'<>'draft' then raise exception 'Expected draft, got %', r; end if;
 perform public.agent_finish(run,'completed',jsonb_build_object('test',true));
end $$;
rollback;
