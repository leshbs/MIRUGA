begin;
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
do $$ declare denied boolean:=false; begin
 if (select count(*) from public.businesses)<>1 or (select count(*) from public.partners)<>2 or (select count(*) from public.products)<>1 or (select count(*) from public.stock_balances)<>3 then raise exception 'owner A read isolation failed'; end if;
 if exists(select 1 from public.stock_balances where business_id='10000000-0000-0000-0000-000000000002') then raise exception 'cross business stock leak'; end if;
 begin perform public.set_stock('10000000-0000-0000-0000-000000000002',null,'30000000-0000-0000-0000-000000000002',0,'attack','cross-business'); exception when insufficient_privilege then denied:=true; end;
 if not denied then raise exception 'cross business mutation allowed'; end if;
 denied:=false;
 begin update public.stock_balances set quantity=0 where business_id='10000000-0000-0000-0000-000000000002'; if found then raise exception 'cross business direct update succeeded'; end if; exception when insufficient_privilege then denied:=true; end;
 denied:=false;
 begin insert into public.stock_balances(business_id,product_id,quantity) values('10000000-0000-0000-0000-000000000002','30000000-0000-0000-0000-000000000002',999); exception when insufficient_privilege then denied:=true; end;
 if not denied then raise exception 'direct insert bypassed RLS'; end if;
 if exists(select 1 from public.stock_movements) or exists(select 1 from public.idempotency_records) or exists(select 1 from public.reservations) then raise exception 'sensitive tables exposed'; end if;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
do $$ begin if (select count(*) from public.businesses)<>1 or (select count(*) from public.stock_balances)<>2 or (select count(*) from public.proposals)<>0 or exists(select 1 from public.sales_reports where business_id <> '10000000-0000-0000-0000-000000000002') then raise exception 'owner B read isolation failed'; end if; end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',true);
do $$ declare denied boolean:=false; begin
 if (select count(*) from public.partners)<>1 or (select count(*) from public.stock_balances)<>1 or (select count(*) from public.sales_reports)<>5 or (select count(*) from public.proposals)<>0 then raise exception 'partner read isolation failed'; end if;
 begin perform public.submit_sales('10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000002','30000000-0000-0000-0000-000000000001',(now() at time zone 'Asia/Jakarta')::date,1,'attack'); exception when insufficient_privilege then denied:=true; end;
 if not denied then raise exception 'partner could report for another partner'; end if;
 denied:=false;
 begin perform public.miruga_calculation('10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000002','30000000-0000-0000-0000-000000000001'); exception when insufficient_privilege then denied:=true; end;
 if not denied then raise exception 'private calculation helper callable'; end if;
end $$;
rollback;
