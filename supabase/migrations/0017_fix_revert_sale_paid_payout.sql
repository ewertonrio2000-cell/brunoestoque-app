-- 0017_fix_revert_sale_paid_payout.sql
-- Bug: o revert_sale anterior marcava qualquer payout do sale como 'cancelado',
-- mesmo se já tivesse sido pago. Isso apagava o histórico de pagamento.
--
-- Fix:
--   - Se payout estava 'pendente' → vira 'cancelado' (não precisa transferir)
--   - Se payout estava 'pago'     → mantém 'pago' + adiciona nota informativa
--     ("Venda devolvida em X — repasse já havia sido pago; trate o estorno
--     manualmente com o parceiro")

create or replace function public.revert_sale(
  p_sale_id uuid,
  p_reason text,
  p_as_cancellation boolean default false
)
returns table (
  notification_id uuid
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_sale record;
  v_item record;
  v_notification_id uuid;
  v_payout record;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Nao autenticado' using errcode = '28000';
  end if;
  if not public.is_staff_or_owner() then
    raise exception 'Sem permissao' using errcode = '42501';
  end if;

  if p_reason is null or length(trim(p_reason)) < 3 then
    raise exception 'Motivo obrigatorio (min 3 caracteres)' using errcode = '22023';
  end if;

  select * into v_sale from public.sales where id = p_sale_id for update;
  if not found then
    raise exception 'Venda nao encontrada' using errcode = 'P0002';
  end if;
  if v_sale.status <> 'concluida' then
    raise exception 'Venda ja esta % e nao pode ser revertida', v_sale.status using errcode = '22023';
  end if;

  -- Reabastece estoque e loga movements
  for v_item in
    select si.*, p.name as product_name
      from public.sale_items si
      join public.products p on p.id = si.product_id
     where si.sale_id = p_sale_id
  loop
    update public.inventory
       set quantity = quantity + v_item.quantity
     where product_id = v_item.product_id;

    insert into public.stock_movements (
      product_id, type, quantity, reason, reference_id, reference_table, user_id
    )
    values (
      v_item.product_id, 'devolucao', v_item.quantity,
      coalesce(p_reason, 'Devolucao venda #' || v_sale.sale_number),
      p_sale_id, 'sales', v_user_id
    );
  end loop;

  -- Atualiza status da venda
  update public.sales
     set status = (case when p_as_cancellation then 'cancelada'::public.sale_status else 'devolvida'::public.sale_status end),
         notes = coalesce(notes, '') ||
           e'\n[' || to_char(now(), 'DD/MM/YYYY HH24:MI') || '] ' ||
           (case when p_as_cancellation then 'CANCELADA: ' else 'DEVOLVIDA: ' end) ||
           p_reason
   where id = p_sale_id;

  -- Atualiza repasse + notifica parceiro (se parceiro)
  if v_sale.channel = 'parceiro' then
    select * into v_payout
      from public.partner_payouts
     where sale_id = p_sale_id
     for update;

    if found then
      if v_payout.status = 'pendente' then
        update public.partner_payouts
           set status = 'cancelado',
               notes = coalesce(notes, '') ||
                 e'\nRevertida em ' || to_char(now(), 'DD/MM/YYYY HH24:MI') || ': ' || p_reason
         where id = v_payout.id;
      elsif v_payout.status = 'pago' then
        -- Mantém como 'pago' (preserva histórico); apenas anota a devolução.
        update public.partner_payouts
           set notes = coalesce(notes, '') ||
                 e'\n⚠️ ATENÇÃO: venda devolvida em ' ||
                 to_char(now(), 'DD/MM/YYYY HH24:MI') ||
                 ' mas repasse já estava PAGO. Trate o estorno manualmente com o parceiro. Motivo: ' || p_reason
         where id = v_payout.id;
      end if;
    end if;

    insert into public.whatsapp_notifications (
      partner_id, sale_id, phone, message, status
    )
    select
      p.id, p_sale_id,
      coalesce(p.whatsapp_phone, ''),
      'pending render',
      'pendente'
    from public.partners p
    where p.id = v_sale.partner_id
    returning id into v_notification_id;
  end if;

  -- Audit log
  insert into public.audit_logs (user_id, action, entity_type, entity_id, metadata)
  values (
    v_user_id,
    (case when p_as_cancellation then 'sale.cancel' else 'sale.return' end),
    'sales', p_sale_id,
    jsonb_build_object('reason', p_reason, 'sale_number', v_sale.sale_number)
  );

  return query select v_notification_id;
end;
$$;

comment on function public.revert_sale is
  'Reverte venda concluida: devolve estoque, marca status, cancela repasse PENDENTE (ou apenas anota se ja pago), notifica parceiro.';

grant execute on function public.revert_sale(uuid, text, boolean) to authenticated;
