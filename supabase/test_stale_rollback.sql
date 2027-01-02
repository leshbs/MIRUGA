begin;
do $$
declare b uuid; partner uuid; product uuid; r jsonb;
begin
 select s.business_id,s.partner_id,s.product_id into b,partner,product from public.stock_balances s where s.partner_id is not null and s.quantity=5 limit 1;
 update public.sales_reports set report_date=report_date-30 where business_id=b and partner_id=partner and product_id=product;
 r:=public.miruga_calculation(b,partner,product);
 if r->>'quality'<>'stale' then raise exception 'Expected stale, got %',r; end if;
end $$;
rollback;
