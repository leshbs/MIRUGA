-- Foundation only: authenticated users can read their own membership and business.
-- Business data writes are intentionally closed until authorized services are implemented.
create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  created_at timestamptz not null default now()
);
create table public.partners (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id),
  name text not null check (length(trim(name)) > 0),
  active boolean not null default true,
  unique (business_id, id)
);
create table public.memberships (
  business_id uuid not null references public.businesses(id),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'partner')),
  partner_id uuid,
  primary key (business_id, user_id),
  foreign key (business_id, partner_id) references public.partners(business_id, id),
  check ((role = 'partner' and partner_id is not null) or (role = 'owner' and partner_id is null))
);
create table public.products (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id),
  name text not null check (length(trim(name)) > 0),
  sku text,
  active boolean not null default true,
  unique (business_id, id), unique (business_id, sku)
);
create table public.business_policies (
  business_id uuid primary key references public.businesses(id),
  version integer not null default 1 check (version > 0),
  coverage_days integer not null default 7 check (coverage_days > 0),
  safety_days integer not null default 3 check (safety_days >= 0),
  freshness_days integer not null default 3 check (freshness_days > 0),
  completeness_days_required integer not null default 5,
  completeness_window_days integer not null default 7,
  strategic_reserve_percent integer not null default 10 check (strategic_reserve_percent between 0 and 100),
  check (completeness_days_required between 1 and completeness_window_days)
);
alter table public.businesses enable row level security;
alter table public.partners enable row level security;
alter table public.memberships enable row level security;
alter table public.products enable row level security;
alter table public.business_policies enable row level security;
create policy membership_self on public.memberships for select to authenticated using (user_id = (select auth.uid()));
create policy business_member on public.businesses for select to authenticated using (exists (select 1 from public.memberships m where m.business_id = id and m.user_id = (select auth.uid())));
create policy partners_owner_or_self on public.partners for select to authenticated using (exists (select 1 from public.memberships m where m.business_id = partners.business_id and m.user_id = (select auth.uid()) and (m.role = 'owner' or m.partner_id = partners.id)));
create policy products_member on public.products for select to authenticated using (exists (select 1 from public.memberships m where m.business_id = products.business_id and m.user_id = (select auth.uid())));
create policy policies_owner on public.business_policies for select to authenticated using (exists (select 1 from public.memberships m where m.business_id = business_policies.business_id and m.user_id = (select auth.uid()) and m.role = 'owner'));
