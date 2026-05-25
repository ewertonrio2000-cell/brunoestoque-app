-- 0005_stock_movements.sql
-- Audit trail completo de movimentacoes de estoque.
-- Toda mudanca em inventory deve gerar um movement.

create table public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete restrict,
  type public.movement_type not null,
  quantity integer not null check (quantity <> 0),
  reason text,
  reference_id uuid,
  reference_table text,
  user_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

comment on table public.stock_movements is 'Audit log de toda movimentacao de estoque. quantity positivo = entrada/devolucao; negativo = saida/perda/venda.';
comment on column public.stock_movements.reference_id is 'ID da venda/devolucao que gerou esta movimentacao, quando aplicavel.';

create index stock_movements_product_idx on public.stock_movements (product_id, created_at desc);
create index stock_movements_type_idx on public.stock_movements (type);
create index stock_movements_reference_idx on public.stock_movements (reference_id) where reference_id is not null;
create index stock_movements_created_idx on public.stock_movements (created_at desc);
