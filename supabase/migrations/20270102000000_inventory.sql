begin;
-- MVP inventory and agent workflow. All mutations use narrowly scoped functions.
create table public.stock_balances (
 id uuid primary key default gen_random_uuid(), business_id uuid not null references public.businesses(id), product_id uuid not null,
 partner_id uuid, quantity integer not null default 0 check(quantity >= 0), reserved integer not null default 0 check(reserved >= 0 and reserved <= quantity),
 foreign key (business_id,product_id) references public.products(business_id,id),
 foreign key (business_id,partner_id) references public.partners(business_id,id),
 check (partner_id is null or reserved = 0), unique nulls not distinct (business_id,product_id,partner_id)
);
create table public.stock_movements (
 id uuid primary key default gen_random_uuid(), business_id uuid not null, balance_id uuid not null references public.stock_balances(id),
 quantity_delta integer not null, type text not null, reference_id uuid, actor_id uuid not null references auth.users(id), created_at timestamptz not null default now()
);
create table public.sales_reports (
 id uuid primary key default gen_random_uuid(), business_id uuid not null, partner_id uuid not null, product_id uuid not null,
 report_date date not null, quantity_sold integer not null check(quantity_sold >= 0), created_by uuid not null references auth.users(id), created_at timestamptz not null default now(),
 foreign key (business_id,partner_id) references public.partners(business_id,id), foreign key (business_id,product_id) references public.products(business_id,id),
 unique (business_id,partner_id,product_id,report_date)
);
create table public.agent_runs (id uuid primary key default gen_random_uuid(), business_id uuid not null references public.businesses(id), actor_id uuid not null references auth.users(id), status text not null check(status in ('running','completed','partial','failed')), started_at timestamptz not null default now(), finished_at timestamptz, summary jsonb);
create table public.tool_runs (id uuid primary key default gen_random_uuid(), agent_run_id uuid not null references public.agent_runs(id), tool_name text not null, status text not null, result_summary jsonb, created_at timestamptz not null default now());
create table public.proposals (
 id uuid primary key default gen_random_uuid(), business_id uuid not null, partner_id uuid not null, product_id uuid not null,
 status text not null default 'draft' check(status in ('draft','approved','rejected','cancelled')), version integer not null default 1,
 quantity integer not null check(quantity > 0), reason text not null, calculation_snapshot jsonb not null, policy_version integer not null,
 created_by uuid not null references auth.users(id), agent_run_id uuid references public.agent_runs(id), created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 foreign key (business_id,partner_id) references public.partners(business_id,id), foreign key (business_id,product_id) references public.products(business_id,id)
);
create table public.reservations (proposal_id uuid primary key references public.proposals(id), balance_id uuid not null references public.stock_balances(id), quantity integer not null check(quantity > 0), released_at timestamptz);
create table public.audit_events (id uuid primary key default gen_random_uuid(), business_id uuid not null references public.businesses(id), actor_id uuid not null references auth.users(id), action text not null, entity_type text not null, entity_id uuid not null, details jsonb not null default '{}', created_at timestamptz not null default now());
create table public.idempotency_records (business_id uuid not null, actor_id uuid not null, operation text not null, key text not null, request_body jsonb not null, response jsonb not null, created_at timestamptz not null default now(), primary key(business_id,actor_id,operation,key));

alter table public.stock_balances enable row level security;
alter table public.stock_movements enable row level security;
alter table public.sales_reports enable row level security;
alter table public.agent_runs enable row level security;
alter table public.tool_runs enable row level security;
alter table public.proposals enable row level security;
alter table public.reservations enable row level security;
alter table public.audit_events enable row level security;
alter table public.idempotency_records enable row level security;
create policy balances_read on public.stock_balances for select to authenticated using (exists(select 1 from public.memberships m where m.business_id=stock_balances.business_id and m.user_id=(select auth.uid()) and (m.role='owner' or m.partner_id=stock_balances.partner_id)));
create policy reports_read on public.sales_reports for select to authenticated using (exists(select 1 from public.memberships m where m.business_id=sales_reports.business_id and m.user_id=(select auth.uid()) and (m.role='owner' or m.partner_id=sales_reports.partner_id)));
create policy proposals_read on public.proposals for select to authenticated using (exists(select 1 from public.memberships m where m.business_id=proposals.business_id and m.user_id=(select auth.uid()) and m.role='owner'));
create policy audits_read on public.audit_events for select to authenticated using (exists(select 1 from public.memberships m where m.business_id=audit_events.business_id and m.user_id=(select auth.uid()) and m.role='owner'));
create policy runs_read on public.agent_runs for select to authenticated using (exists(select 1 from public.memberships m where m.business_id=agent_runs.business_id and m.user_id=(select auth.uid()) and m.role='owner'));
create policy tools_read on public.tool_runs for select to authenticated using (exists(select 1 from public.agent_runs r join public.memberships m on m.business_id=r.business_id where r.id=tool_runs.agent_run_id and m.user_id=(select auth.uid()) and m.role='owner'));

-- This helper is private: SECURITY DEFINER callers must first authorize the caller.
create function public.miruga_calculation(p_business uuid,p_partner uuid,p_product uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare pol public.business_policies%rowtype; bal integer; allocated integer; available integer; days integer; sold integer; last_day date; today date := (now() at time zone 'Asia/Jakarta')::date; ads numeric; target integer; need integer; quality text;
begin
 select * into pol from public.business_policies where business_id=p_business;
 if not found then return jsonb_build_object('quality','missing','reason','Kebijakan usaha belum diatur'); end if;
 select quantity into bal from public.stock_balances where business_id=p_business and partner_id=p_partner and product_id=p_product;
 if not found then return jsonb_build_object('quality','missing','reason','Saldo mitra belum tersedia'); end if;
 select count(*),coalesce(sum(quantity_sold),0),max(report_date) into days,sold,last_day from public.sales_reports where business_id=p_business and partner_id=p_partner and product_id=p_product and report_date between today-(pol.completeness_window_days-1) and today;
 quality := case when days=0 then 'missing' when last_day < today-(pol.freshness_days-1) then 'stale' when days < pol.completeness_days_required then 'missing' else 'fresh' end;
 select coalesce(sum(quantity),0) into allocated from public.proposals where business_id=p_business and partner_id=p_partner and product_id=p_product and status='approved';
 select quantity-reserved into available from public.stock_balances where business_id=p_business and partner_id is null and product_id=p_product;
 if quality <> 'fresh' then return jsonb_build_object('quality',quality,'valid_days',days,'last_report_date',last_day,'as_of',today,'policy_version',pol.version); end if;
 ads:=sold::numeric/days; target:=ceil(ads*(pol.coverage_days+pol.safety_days)); need:=greatest(0,target-bal-allocated);
 return jsonb_build_object('quality',quality,'valid_days',days,'units_sold',sold,'ads',ads,'target',target,'partner_stock',bal,'allocated',allocated,'need',need,'central_available',coalesce(available,0),'coverage_days',pol.coverage_days,'safety_days',pol.safety_days,'policy_version',pol.version,'last_report_date',last_day,'as_of',today,'timezone','Asia/Jakarta');
end $$;
revoke all on function public.miruga_calculation(uuid,uuid,uuid) from public,anon,authenticated;

create function public.submit_sales(p_business uuid,p_partner uuid,p_product uuid,p_date date,p_quantity integer,p_key text) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); req jsonb:=jsonb_build_object('partner',p_partner,'product',p_product,'date',p_date,'quantity',p_quantity); prev public.idempotency_records%rowtype; bal public.stock_balances%rowtype; rid uuid; result jsonb;
begin
 if uid is null or not exists(select 1 from public.memberships where business_id=p_business and user_id=uid and (role='owner' or (role='partner' and partner_id=p_partner))) then raise exception 'FORBIDDEN' using errcode='42501'; end if;
 if p_key is null or length(trim(p_key)) not between 1 and 200 or p_quantity is null or p_quantity<0 or p_date is null or p_date>(now() at time zone 'Asia/Jakarta')::date then raise exception 'INVALID_INPUT' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_business::text||uid::text||'sale'||p_key,0));
 select * into prev from public.idempotency_records where business_id=p_business and actor_id=uid and operation='sale' and key=p_key;
 if found then if prev.request_body<>req then raise exception 'IDEMPOTENCY_CONFLICT' using errcode='23505'; end if; return prev.response; end if;
 select * into bal from public.stock_balances where business_id=p_business and partner_id=p_partner and product_id=p_product for update;
 if not found or bal.quantity<p_quantity then raise exception 'INSUFFICIENT_STOCK' using errcode='23514'; end if;
 insert into public.sales_reports(business_id,partner_id,product_id,report_date,quantity_sold,created_by) values(p_business,p_partner,p_product,p_date,p_quantity,uid) returning id into rid;
 update public.stock_balances set quantity=quantity-p_quantity where id=bal.id;
 insert into public.stock_movements(business_id,balance_id,quantity_delta,type,reference_id,actor_id) values(p_business,bal.id,-p_quantity,'sale',rid,uid);
 insert into public.audit_events(business_id,actor_id,action,entity_type,entity_id,details) values(p_business,uid,'sales_reported','sales_report',rid,req);
 result:=jsonb_build_object('id',rid,'quantity_sold',p_quantity); insert into public.idempotency_records values(p_business,uid,'sale',p_key,req,result,now()); return result;
end $$;

-- One product per proposal. This keeps each decision atomic and independently reviewable.
create function public.make_restock_draft(p_business uuid,p_partner uuid,p_product uuid,p_run uuid default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); calc jsonb; pol public.business_policies%rowtype; amount integer; pid uuid; reserve integer;
begin
 if uid is null or not exists(select 1 from public.memberships where business_id=p_business and user_id=uid and role='owner') then raise exception 'FORBIDDEN' using errcode='42501'; end if;
 if p_run is not null and not exists(select 1 from public.agent_runs where id=p_run and business_id=p_business and actor_id=uid and status='running') then raise exception 'INVALID_RUN' using errcode='22023'; end if;
 select * into pol from public.business_policies where business_id=p_business; calc:=public.miruga_calculation(p_business,p_partner,p_product);
 if calc->>'quality'<>'fresh' then return jsonb_build_object('status','data_not_ready','calculation',calc); end if;
 reserve:=ceil((calc->>'central_available')::integer * pol.strategic_reserve_percent / 100.0);
 amount:=least((calc->>'need')::integer,greatest(0,(calc->>'central_available')::integer-reserve));
 if amount<=0 then return jsonb_build_object('status','no_proposal','calculation',calc); end if;
 insert into public.proposals(business_id,partner_id,product_id,quantity,reason,calculation_snapshot,policy_version,created_by,agent_run_id) values(p_business,p_partner,p_product,amount,'Kebutuhan dihitung dari laporan valid dan stok tersedia.',calc,pol.version,uid,p_run) returning id into pid;
 insert into public.audit_events(business_id,actor_id,action,entity_type,entity_id,details) values(p_business,uid,'draft_created','proposal',pid,jsonb_build_object('quantity',amount));
 return jsonb_build_object('status','draft','id',pid,'quantity',amount,'calculation',calc);
end $$;
create unique index one_open_proposal on public.proposals(business_id,partner_id,product_id) where status='draft';
insert into public.business_policies(business_id) select id from public.businesses on conflict do nothing;

create function public.set_stock(p_business uuid,p_partner uuid,p_product uuid,p_quantity integer,p_reason text,p_key text) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); b public.stock_balances%rowtype; prev public.idempotency_records%rowtype; req jsonb:=jsonb_build_object('partner',p_partner,'product',p_product,'quantity',p_quantity,'reason',p_reason); answer jsonb;
begin
 if uid is null or not exists(select 1 from public.memberships where business_id=p_business and user_id=uid and role='owner') then raise exception 'FORBIDDEN' using errcode='42501'; end if;
 if p_quantity is null or p_quantity<0 or p_reason is null or length(trim(p_reason))=0 or p_key is null or length(trim(p_key)) not between 1 and 200 then raise exception 'INVALID_INPUT' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_business::text||uid::text||'stock'||p_key,0));
 select * into prev from public.idempotency_records where business_id=p_business and actor_id=uid and operation='stock' and key=p_key;
 if found then if prev.request_body<>req then raise exception 'IDEMPOTENCY_CONFLICT' using errcode='23505'; end if; return prev.response; end if;
 insert into public.stock_balances(business_id,partner_id,product_id,quantity) values(p_business,p_partner,p_product,0) on conflict (business_id,product_id,partner_id) do nothing;
 select * into b from public.stock_balances where business_id=p_business and partner_id is not distinct from p_partner and product_id=p_product for update;
 if p_quantity < b.reserved then raise exception 'BELOW_RESERVED' using errcode='23514'; end if;
 update public.stock_balances set quantity=p_quantity where id=b.id;
 insert into public.stock_movements(business_id,balance_id,quantity_delta,type,actor_id) values(p_business,b.id,p_quantity-b.quantity,'adjustment',uid);
 insert into public.audit_events(business_id,actor_id,action,entity_type,entity_id,details) values(p_business,uid,'stock_adjusted','stock_balance',b.id,req||jsonb_build_object('previous_quantity',b.quantity));
 answer:=jsonb_build_object('id',b.id,'quantity',p_quantity,'reserved',b.reserved); insert into public.idempotency_records values(p_business,uid,'stock',p_key,req,answer,now()); return answer;
end $$;

create function public.decide_proposal(p_business uuid,p_id uuid,p_version integer,p_action text,p_reason text,p_key text,p_quantity integer default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); p public.proposals%rowtype; b public.stock_balances%rowtype; pol public.business_policies%rowtype; prev public.idempotency_records%rowtype; req jsonb:=jsonb_build_object('id',p_id,'version',p_version,'action',p_action,'reason',p_reason,'quantity',p_quantity); calc jsonb; reserve integer; available integer; answer jsonb;
begin
 if uid is null or not exists(select 1 from public.memberships where business_id=p_business and user_id=uid and role='owner') then raise exception 'FORBIDDEN' using errcode='42501'; end if;
 if p_key is null or length(trim(p_key)) not between 1 and 200 or p_version is null or p_action is null or p_action not in ('edit','approve','reject','cancel') then raise exception 'INVALID_INPUT' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_business::text||uid::text||'decision'||p_key,0));
 select * into prev from public.idempotency_records where business_id=p_business and actor_id=uid and operation='decision' and key=p_key;
 if found then if prev.request_body<>req then raise exception 'IDEMPOTENCY_CONFLICT' using errcode='23505'; end if; return prev.response; end if;
 select * into p from public.proposals where id=p_id and business_id=p_business for update;
 if not found then raise exception 'NOT_FOUND' using errcode='P0002'; end if;
 if p.version<>p_version or (p_action='cancel' and p.status<>'approved') or (p_action<>'cancel' and p.status<>'draft') then raise exception 'VERSION_OR_STATUS_CONFLICT' using errcode='23505'; end if;
 if p_action in ('edit','reject','cancel') and (p_reason is null or length(trim(p_reason))=0) then raise exception 'REASON_REQUIRED' using errcode='22023'; end if;
 if p_action='edit' then
   if p_quantity is null or p_quantity<=0 then raise exception 'INVALID_QUANTITY' using errcode='22023'; end if;
   update public.proposals set quantity=p_quantity,reason=p_reason,version=version+1,updated_at=now() where id=p_id returning * into p;
 elsif p_action='approve' then
   select * into b from public.stock_balances where business_id=p_business and product_id=p.product_id and partner_id is null for update;
   if not found then raise exception 'INSUFFICIENT_STOCK' using errcode='23514'; end if;
   -- Serialize with sales and stock corrections on the same partner balance.
   perform 1 from public.stock_balances where business_id=p_business and product_id=p.product_id and partner_id=p.partner_id for update;
   select * into pol from public.business_policies where business_id=p_business for share;
   calc:=public.miruga_calculation(p_business,p.partner_id,p.product_id);
   if calc->>'quality'<>'fresh' or pol.version<>p.policy_version then raise exception 'DATA_NOT_ELIGIBLE' using errcode='23514'; end if;
   available:=b.quantity-b.reserved; reserve:=ceil(available*pol.strategic_reserve_percent/100.0);
   if p.quantity>available then raise exception 'INSUFFICIENT_STOCK' using errcode='23514'; end if;
   if p.quantity>available-reserve and (p_reason is null or length(trim(p_reason))=0) then raise exception 'RESERVE_REASON_REQUIRED' using errcode='23514'; end if;
   update public.stock_balances set reserved=reserved+p.quantity where id=b.id;
   insert into public.reservations(proposal_id,balance_id,quantity) values(p.id,b.id,p.quantity);
   update public.proposals set status='approved',version=version+1,updated_at=now() where id=p_id returning * into p;
 elsif p_action='reject' then update public.proposals set status='rejected',version=version+1,updated_at=now() where id=p_id returning * into p;
 else
   select s.* into b from public.stock_balances s join public.reservations r on r.balance_id=s.id where r.proposal_id=p.id and r.released_at is null for update of s;
   if not found then raise exception 'RESERVATION_MISSING' using errcode='23514'; end if;
   update public.stock_balances set reserved=reserved-p.quantity where id=b.id;
   update public.reservations set released_at=now() where proposal_id=p.id and released_at is null;
   update public.proposals set status='cancelled',version=version+1,updated_at=now() where id=p_id returning * into p;
 end if;
 answer:=jsonb_build_object('id',p.id,'status',p.status,'version',p.version,'quantity',p.quantity);
 insert into public.audit_events(business_id,actor_id,action,entity_type,entity_id,details) values(p_business,uid,'proposal_'||p_action,'proposal',p.id,req||jsonb_build_object('available_before',available,'reserve_before',reserve));
 insert into public.idempotency_records values(p_business,uid,'decision',p_key,req,answer,now()); return answer;
end $$;

create function public.agent_start(p_business uuid) returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); rid uuid;
begin
 if uid is null or not exists(select 1 from public.memberships where business_id=p_business and user_id=uid and role='owner') then raise exception 'FORBIDDEN' using errcode='42501'; end if;
 insert into public.agent_runs(business_id,actor_id,status) values(p_business,uid,'running') returning id into rid; return rid;
end $$;
create function public.agent_finish(p_run uuid,p_status text,p_summary jsonb) returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); r public.agent_runs%rowtype;
begin
 select * into r from public.agent_runs where id=p_run and actor_id=uid and status='running' for update;
 if not found or not exists(select 1 from public.memberships where business_id=r.business_id and user_id=uid and role='owner') then raise exception 'FORBIDDEN' using errcode='42501'; end if;
 if p_status not in ('completed','partial','failed') then raise exception 'INVALID_STATUS' using errcode='22023'; end if;
 update public.agent_runs set status=p_status,summary=p_summary,finished_at=now() where id=p_run;
 insert into public.tool_runs(agent_run_id,tool_name,status,result_summary) values(p_run,'make_restock_draft',p_status,p_summary);
 insert into public.audit_events(business_id,actor_id,action,entity_type,entity_id,details) values(r.business_id,uid,'agent_run_'||p_status,'agent_run',p_run,p_summary);
end $$;
revoke all on function public.submit_sales(uuid,uuid,uuid,date,integer,text), public.set_stock(uuid,uuid,uuid,integer,text,text), public.make_restock_draft(uuid,uuid,uuid,uuid), public.decide_proposal(uuid,uuid,integer,text,text,text,integer), public.agent_start(uuid), public.agent_finish(uuid,text,jsonb) from public,anon;
grant execute on function public.submit_sales(uuid,uuid,uuid,date,integer,text), public.set_stock(uuid,uuid,uuid,integer,text,text), public.make_restock_draft(uuid,uuid,uuid,uuid), public.decide_proposal(uuid,uuid,integer,text,text,text,integer), public.agent_start(uuid), public.agent_finish(uuid,text,jsonb) to authenticated;

commit;
