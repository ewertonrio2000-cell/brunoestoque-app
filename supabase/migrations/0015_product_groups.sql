-- 0015_product_groups.sql
-- Agrupa variações do mesmo produto (lotes diferentes com cust o/preço distintos).
-- Quando duplica um produto, o novo registro herda o group_id do original
-- para calcular médias ponderadas das variações.

alter table public.products
  add column if not exists group_id uuid not null default gen_random_uuid();

-- Cada produto existente recebe seu próprio group_id (singleton).
update public.products
   set group_id = id
 where group_id is null
    or group_id = '00000000-0000-0000-0000-000000000000';

create index if not exists products_group_idx
  on public.products (group_id);

comment on column public.products.group_id is
  'Agrupa variações do mesmo produto. Duplicação copia este id para vincular lotes.';
