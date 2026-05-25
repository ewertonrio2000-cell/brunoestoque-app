-- 0009_app_settings.sql
-- Configuracoes globais (singleton): template WhatsApp, credenciais provider, etc.

create table public.app_settings (
  id integer primary key default 1,
  whatsapp_template_sale text not null default
$default$🛒 Nova venda — {partner_name}
Pedido #{sale_number} — {data_hora}
Produto(s):
{itens}
Valor que cabe a você: R$ {amount_due}
Forma de pagamento: {payment_method}
Obrigado!$default$,
  whatsapp_template_return text not null default
$default$🔄 Devolução registrada — {partner_name}
Pedido #{sale_number} — {data_hora}
Motivo: {reason}
O repasse correspondente foi cancelado.$default$,
  business_name text not null default 'Minha Loja',
  business_phone text,
  business_address text,
  receipt_footer text default 'Obrigado pela preferência!',
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id) on delete set null,
  constraint app_settings_singleton check (id = 1)
);

comment on table public.app_settings is 'Singleton (linha unica com id=1) com configuracoes globais do app.';

create trigger app_settings_set_updated_at
  before update on public.app_settings
  for each row execute function public.set_updated_at();

-- Garante que a linha exista
insert into public.app_settings (id) values (1) on conflict (id) do nothing;
