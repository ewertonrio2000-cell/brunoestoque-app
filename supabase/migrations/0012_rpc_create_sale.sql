-- 0012_rpc_create_sale.sql
-- RPC atomica para registrar uma venda completa:
--   1. Valida canal e parceiro
--   2. Valida estoque disponivel para cada item
--   3. Insere sales + sale_items (com snapshots de preco)
--   4. Atualiza inventory
--   5. Insere stock_movements
--   6. Se canal=parceiro, insere partner_payouts e prepara whatsapp_notifications (status='pendente')
-- Tudo em uma transacao. Em erro, rollback total.

create or replace function public.create_sale(
  p_channel public.sale_channel,
  p_partner_id uuid,
  p_customer_name text,
  p_payment_method public.payment_method,
  p_discount numeric,
  p_notes text,
  p_items jsonb
)
returns table (
  sale_id uuid,
  sale_number bigint,
  payout_id uuid,
  notification_id uuid
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_sale_id uuid;
  v_sale_number bigint;
  v_subtotal numeric(12,2) := 0;
  v_total numeric(12,2);
  v_payout_id uuid;
  v_notification_id uuid;
  v_amount_due numeric(12,2) := 0;
  v_item jsonb;
  v_product record;
  v_qty integer;
  v_current_qty integer;
  v_line_total numeric(12,2);
begin
  -- Auth
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Nao autenticado' using errcode = '28000';
  end if;

  if not public.is_staff_or_owner() then
    raise exception 'Sem permissao para criar vendas' using errcode = '42501';
  end if;

  -- Validacao basica
  if p_channel = 'parceiro' and p_partner_id is null then
    raise exception 'Venda de parceiro requer partner_id' using errcode = '22023';
  end if;
  if p_channel = 'proprio' and p_partner_id is not null then
    raise exception 'Venda propria nao pode ter partner_id' using errcode = '22023';
  end if;

  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Carrinho vazio' using errcode = '22023';
  end if;

  if p_discount is null or p_discount < 0 then
    p_discount := 0;
  end if;

  -- Primeiro passo: validar itens e calcular subtotal + amount_due
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item ->> 'quantity')::integer;
    if v_qty is null or v_qty <= 0 then
      raise exception 'Quantidade invalida' using errcode = '22023';
    end if;

    select p.*, i.quantity as current_qty
      into v_product
    from public.products p
    join public.inventory i on i.product_id = p.id
    where p.id = (v_item ->> 'product_id')::uuid
    for update of i;

    if not found then
      raise exception 'Produto nao encontrado: %', v_item ->> 'product_id' using errcode = 'P0002';
    end if;

    if not v_product.active then
      raise exception 'Produto inativo: %', v_product.name using errcode = '42501';
    end if;

    -- Coerencia de canal
    if p_channel = 'parceiro' then
      if v_product.source <> 'partner' or v_product.partner_id <> p_partner_id then
        raise exception 'Produto "%" nao pertence ao parceiro selecionado', v_product.name using errcode = '22023';
      end if;
    else
      if v_product.source <> 'own' then
        raise exception 'Produto "%" nao e proprio', v_product.name using errcode = '22023';
      end if;
    end if;

    -- Validacao de estoque
    if v_product.current_qty < v_qty then
      raise exception 'Estoque insuficiente para "%". Disponivel: %, solicitado: %',
        v_product.name, v_product.current_qty, v_qty
        using errcode = '22023';
    end if;

    v_line_total := v_product.sale_price * v_qty;
    v_subtotal := v_subtotal + v_line_total;
    if p_channel = 'parceiro' then
      v_amount_due := v_amount_due + (v_product.cost + v_product.partner_profit) * v_qty;
    end if;
  end loop;

  if p_discount > v_subtotal then
    raise exception 'Desconto maior que subtotal' using errcode = '22023';
  end if;

  v_total := v_subtotal - p_discount;

  -- Insere venda (cabecalho)
  insert into public.sales (
    channel, partner_id, customer_name, payment_method,
    subtotal, discount, total, notes, user_id
  )
  values (
    p_channel, p_partner_id, p_customer_name, p_payment_method,
    v_subtotal, p_discount, v_total, p_notes, v_user_id
  )
  returning id, sale_number into v_sale_id, v_sale_number;

  -- Segundo passo: insere itens + atualiza estoque + log
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item ->> 'quantity')::integer;

    select * into v_product
    from public.products
    where id = (v_item ->> 'product_id')::uuid;

    v_line_total := v_product.sale_price * v_qty;

    insert into public.sale_items (
      sale_id, product_id, quantity,
      unit_cost, unit_partner_profit, unit_my_profit,
      unit_price, line_total
    )
    values (
      v_sale_id, v_product.id, v_qty,
      v_product.cost, v_product.partner_profit, v_product.my_profit,
      v_product.sale_price, v_line_total
    );

    update public.inventory
       set quantity = quantity - v_qty
     where product_id = v_product.id;

    insert into public.stock_movements (
      product_id, type, quantity, reason, reference_id, reference_table, user_id
    )
    values (
      v_product.id, 'venda', -v_qty,
      'Venda #' || v_sale_number,
      v_sale_id, 'sales', v_user_id
    );
  end loop;

  -- Repasse e notificacao (se parceiro)
  if p_channel = 'parceiro' then
    insert into public.partner_payouts (partner_id, sale_id, amount_due)
    values (p_partner_id, v_sale_id, v_amount_due)
    returning id into v_payout_id;

    insert into public.whatsapp_notifications (
      partner_id, sale_id, phone, message, status
    )
    select
      p.id, v_sale_id,
      coalesce(p.whatsapp_phone, ''),
      'pending render',
      'pendente'
    from public.partners p
    where p.id = p_partner_id
    returning id into v_notification_id;
  end if;

  return query select v_sale_id, v_sale_number, v_payout_id, v_notification_id;
end;
$$;

comment on function public.create_sale is 'Cria venda atomica: valida estoque, insere venda+itens, baixa inventory, gera movements, repasse e notificacao WhatsApp (parceiro).';

grant execute on function public.create_sale(
  public.sale_channel, uuid, text, public.payment_method, numeric, text, jsonb
) to authenticated;
