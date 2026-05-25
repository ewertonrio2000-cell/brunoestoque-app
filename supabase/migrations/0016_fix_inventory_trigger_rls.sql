-- 0016_fix_inventory_trigger_rls.sql
-- Bug: ao criar um produto, o trigger ensure_inventory_row() tentava inserir
-- em public.inventory rodando como o usuário, mas inventory não tem policy
-- de INSERT (apenas SELECT e UPDATE). Resultado: violação de RLS.
--
-- Fix: marcar a função como SECURITY DEFINER (roda com privilégios do owner
-- da função, que é postgres, bypassando RLS — como já era o pretendido).

create or replace function public.ensure_inventory_row()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.inventory (product_id, quantity)
  values (new.id, 0)
  on conflict (product_id) do nothing;
  return new;
end;
$$;

comment on function public.ensure_inventory_row is
  'Cria automaticamente linha em inventory quando um produto é inserido. SECURITY DEFINER para bypassar RLS.';
