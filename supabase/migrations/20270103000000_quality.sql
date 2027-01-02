begin;
create or replace function public.miruga_calculation(p_business uuid,p_partner uuid,p_product uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare pol public.business_policies%rowtype; bal integer; allocated integer; available integer; days integer; sold integer; last_day date; today date := (now() at time zone 'Asia/Jakarta')::date; ads numeric; target integer; need integer; quality text;
begin
 select * into pol from public.business_policies where business_id=p_business;
 if not found then return jsonb_build_object('quality','missing','reason','Kebijakan usaha belum diatur'); end if;
 select quantity into bal from public.stock_balances where business_id=p_business and partner_id=p_partner and product_id=p_product;
 if not found then return jsonb_build_object('quality','missing','reason','Saldo mitra belum tersedia'); end if;
 select count(*),coalesce(sum(quantity_sold),0),max(report_date) into days,sold,last_day from public.sales_reports where business_id=p_business and partner_id=p_partner and product_id=p_product and report_date between today-(pol.completeness_window_days-1) and today;
 select max(report_date) into last_day from public.sales_reports where business_id=p_business and partner_id=p_partner and product_id=p_product and report_date <= today;
 quality := case when last_day is null then 'missing' when last_day < today-(pol.freshness_days-1) then 'stale' when days < pol.completeness_days_required then 'missing' else 'fresh' end;
 select coalesce(sum(quantity),0) into allocated from public.proposals where business_id=p_business and partner_id=p_partner and product_id=p_product and status='approved';
 select quantity-reserved into available from public.stock_balances where business_id=p_business and partner_id is null and product_id=p_product;
 if quality <> 'fresh' then return jsonb_build_object('quality',quality,'valid_days',days,'last_report_date',last_day,'as_of',today,'policy_version',pol.version); end if;
 ads:=sold::numeric/days; target:=ceil(ads*(pol.coverage_days+pol.safety_days)); need:=greatest(0,target-bal-allocated);
 return jsonb_build_object('quality',quality,'valid_days',days,'units_sold',sold,'ads',ads,'target',target,'partner_stock',bal,'allocated',allocated,'need',need,'central_available',coalesce(available,0),'coverage_days',pol.coverage_days,'safety_days',pol.safety_days,'policy_version',pol.version,'last_report_date',last_day,'as_of',today,'timezone','Asia/Jakarta');
end $$;
commit;
