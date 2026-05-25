-- 0006_sales.sql
-- Vendas (cabecalho) e itens.
-- O total e os valores 3-camadas sao "snapshotados" no momento da venda
-- (e nao recalculados depois) para preservar historico mesmo se o produto mudar de preco.

create table public.sales (
  id uuid primary key default gen_random_uuid(),
  sale_number bigserial not null,
  channel public.sale_channel not null,
  partner_id uuid references public.partners(id) on delete restrict,
  customer_name text,
  payment_method public.payment_method not null,
  subtotal numeric(12,2) not null check (subtotal >= 0),
  discount numeric(12,2) not null default 0 check (discount >= 0),
  total numeric(12,2) not null check (total >= 0),
  notes text,
  status public.sale_status not null default 'concluida',
  user_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint sales_partner_consistency check (
    (channel = 'parceiro' and partner_id is not null)
    or (channel = 'proprio' and partner_id is null)
  ),
  constraint sales_total_eq_subtotal_minus_discount check (total = subtotal - discount),
  constraint sales_sale_number_unique unique (sale_number)
);

comment on table public.sales is 'Cabecalho de venda. Insercao deve ocorrer apenas via RPC create_sale (atomica).';
comment on column public.sales.sale_number is 'Numero sequencial human-readable para exibicao (#1, #2, ...).';

create trigger sales_set_updated_at
  before update on public.sales
  for each row execute function public.set_updated_at();

create index sales_channel_idx on public.sales (channel);
create index sales_partner_idx on public.sales (partner_id) where partner_id is not null;
create index sales_status_idx on public.sales (status);
create index sales_created_idx on public.sales (created_at desc);
create index sales_sale_number_idx on public.sales (sale_number desc);

create table public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  quantity integer not null check (quantity > 0),
  -- Snapshots no momento da venda:
  unit_cost numeric(12,2) not null check (unit_cost >= 0),
  unit_partner_profit numeric(12,2) not null default 0 check (unit_partner_profit >= 0),
  unit_my_profit numeric(12,2) not null default 0 check (unit_my_profit >= 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  line_total numeric(12,2) not null check (line_total >= 0),
  created_at timestamptz not null default now(),
  constraint sale_items_unit_price_consistency check (
    unit_price = unit_cost + unit_partner_profit + unit_my_profit
  ),
  constraint sale_items_line_total_consistency check (
    line_total = unit_price * quantity
  )
);

comment on table public.sale_items is 'Itens da venda. unit_* sao snapshots no momento da venda; nao mudam mesmo se o produto for re-precificado.';

create index sale_items_sale_idx on public.sale_items (sale_id);
create index sale_items_product_idx on public.sale_items (product_id);
