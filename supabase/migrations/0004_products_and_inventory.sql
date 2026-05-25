-- 0004_products_and_inventory.sql
-- Catalogo unificado de produtos (proprios e de parceiros) + estoque atual.
-- sale_price = cost + partner_profit + my_profit (calculada).

create table public.products (
  id uuid primary key default gen_random_uuid(),
  sku text not null,
  name text not null,
  description text,
  category text,
  unit text not null default 'un',
  source public.product_source not null,
  partner_id uuid references public.partners(id) on delete restrict,
  cost numeric(12,2) not null default 0 check (cost >= 0),
  partner_profit numeric(12,2) not null default 0 check (partner_profit >= 0),
  my_profit numeric(12,2) not null default 0 check (my_profit >= 0),
  sale_price numeric(12,2) generated always as (cost + partner_profit + my_profit) stored,
  min_stock integer not null default 0 check (min_stock >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_sku_unique unique (sku),
  constraint products_partner_consistency check (
    (source = 'partner' and partner_id is not null)
    or (source = 'own' and partner_id is null)
  ),
  constraint products_partner_profit_only_for_partner check (
    source = 'partner' or partner_profit = 0
  )
);

comment on table public.products is 'Catalogo unificado. source=own usa apenas cost (custo de aquisicao) e my_profit; source=partner usa as 3 camadas.';
comment on column public.products.sale_price is 'Calculado: cost + partner_profit + my_profit. Nunca editar diretamente.';

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

create index products_source_idx on public.products (source);
create index products_partner_idx on public.products (partner_id) where partner_id is not null;
create index products_active_idx on public.products (active) where active = true;
create index products_name_search_idx on public.products using gin (to_tsvector('portuguese', name || ' ' || coalesce(description, '')));

-- Tabela separada para inventario (permite locks finos e historico).
create table public.inventory (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  quantity integer not null default 0 check (quantity >= 0),
  updated_at timestamptz not null default now(),
  constraint inventory_product_unique unique (product_id)
);

comment on table public.inventory is 'Quantidade atual em estoque por produto. Modificada apenas via stock_movements/RPCs.';

create trigger inventory_set_updated_at
  before update on public.inventory
  for each row execute function public.set_updated_at();

-- Cria linha de inventory automaticamente para todo produto novo.
create or replace function public.ensure_inventory_row()
returns trigger
language plpgsql
as $$
begin
  insert into public.inventory (product_id, quantity)
  values (new.id, 0)
  on conflict (product_id) do nothing;
  return new;
end;
$$;

create trigger products_ensure_inventory
  after insert on public.products
  for each row execute function public.ensure_inventory_row();
