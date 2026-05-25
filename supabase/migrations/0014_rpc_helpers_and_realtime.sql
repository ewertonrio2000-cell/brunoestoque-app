-- 0014_rpc_helpers_and_realtime.sql
-- RPCs auxiliares para ajuste de estoque + ativacao do Realtime.

-- Ajuste manual de estoque (entrada/saida/perda) atraves de RPC para garantir audit trail.
create or replace function public.adjust_stock(
  p_product_id uuid,
  p_delta integer,
  p_type public.movement_type,
  p_reason text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_current integer;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Nao autenticado' using errcode = '28000';
  end if;
  if not public.is_staff_or_owner() then
    raise exception 'Sem permissao' using errcode = '42501';
  end if;

  if p_delta = 0 then
    raise exception 'Delta nao pode ser zero' using errcode = '22023';
  end if;

  if p_type not in ('entrada', 'ajuste', 'perda') then
    raise exception 'Tipo invalido para ajuste manual: %', p_type using errcode = '22023';
  end if;

  if p_type = 'entrada' and p_delta < 0 then
    raise exception 'Entrada deve ter delta positivo' using errcode = '22023';
  end if;
  if p_type = 'perda' and p_delta > 0 then
    raise exception 'Perda deve ter delta negativo' using errcode = '22023';
  end if;

  select quantity into v_current
    from public.inventory
   where product_id = p_product_id
   for update;

  if not found then
    raise exception 'Produto sem registro de inventory' using errcode = 'P0002';
  end if;

  if (v_current + p_delta) < 0 then
    raise exception 'Operacao deixaria estoque negativo (atual: %, delta: %)', v_current, p_delta using errcode = '22023';
  end if;

  update public.inventory
     set quantity = quantity + p_delta
   where product_id = p_product_id;

  insert into public.stock_movements (
    product_id, type, quantity, reason, user_id
  ) values (
    p_product_id, p_type, p_delta, p_reason, v_user_id
  );
end;
$$;

grant execute on function public.adjust_stock(uuid, integer, public.movement_type, text) to authenticated;

comment on function public.adjust_stock is 'Ajuste manual de estoque com audit trail. Usado nas telas /estoque/proprio e /estoque/parceiros.';

-- Marcar repasse como pago
create or replace function public.mark_payout_paid(
  p_payout_id uuid,
  p_notes text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Nao autenticado' using errcode = '28000';
  end if;
  if not public.is_staff_or_owner() then
    raise exception 'Sem permissao' using errcode = '42501';
  end if;

  update public.partner_payouts
     set status = 'pago',
         paid_at = now(),
         paid_by = v_user_id,
         notes = coalesce(p_notes, notes)
   where id = p_payout_id
     and status = 'pendente';

  if not found then
    raise exception 'Repasse nao encontrado ou ja processado' using errcode = 'P0002';
  end if;
end;
$$;

grant execute on function public.mark_payout_paid(uuid, text) to authenticated;

-- =========================
-- Realtime
-- =========================
-- Habilita realtime para tabelas que afetam estoque e vendas ao vivo.
alter publication supabase_realtime add table public.inventory;
alter publication supabase_realtime add table public.sales;
alter publication supabase_realtime add table public.sale_items;
alter publication supabase_realtime add table public.partner_payouts;
alter publication supabase_realtime add table public.whatsapp_notifications;
