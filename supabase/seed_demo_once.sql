begin;
do $$
declare uid uuid; bid uuid; good_partner uuid; stale_partner uuid; prod uuid; day_offset integer;
begin
 if (select count(*) from auth.users where email_confirmed_at is not null) <> 1 or exists(select 1 from public.businesses) then raise exception 'Bootstrap aborted: requires exactly one confirmed user and no businesses'; end if;
 select id into uid from auth.users where email_confirmed_at is not null limit 1;
 perform set_config('request.jwt.claim.sub',uid::text,true);
 insert into public.businesses(name) values('MIRUGA Demo') returning id into bid;
 insert into public.memberships(business_id,user_id,role) values(bid,uid,'owner');
 insert into public.business_policies(business_id) values(bid);
 insert into public.partners(business_id,name) values(bid,'Mitra Segar (Demo)') returning id into good_partner;
 insert into public.partners(business_id,name) values(bid,'Mitra Belum Melapor (Demo)') returning id into stale_partner;
 insert into public.products(business_id,name,sku) values(bid,'Produk Kemasan (Demo)','DEMO-001') returning id into prod;
 perform public.set_stock(bid,null,prod,50,'Saldo awal sintetis','seed-central');
 perform public.set_stock(bid,good_partner,prod,20,'Saldo awal sintetis','seed-partner-fresh');
 perform public.set_stock(bid,stale_partner,prod,8,'Saldo awal sintetis','seed-partner-missing');
 for day_offset in 0..4 loop
  perform public.submit_sales(bid,good_partner,prod,(now() at time zone 'Asia/Jakarta')::date-day_offset,3,'seed-sale-'||day_offset);
 end loop;
end $$;
commit;
