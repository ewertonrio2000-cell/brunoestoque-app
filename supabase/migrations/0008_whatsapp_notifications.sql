-- 0008_whatsapp_notifications.sql
-- Log de notificacoes WhatsApp enviadas aos parceiros.

create table public.whatsapp_notifications (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners(id) on delete restrict,
  sale_id uuid references public.sales(id) on delete set null,
  phone text not null,
  message text not null,
  status public.whatsapp_status not null default 'pendente',
  attempt_count integer not null default 0,
  provider text,
  provider_message_id text,
  provider_response jsonb,
  error_message text,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.whatsapp_notifications is 'Log de todas as notificacoes WhatsApp disparadas pelo sistema.';
comment on column public.whatsapp_notifications.provider is 'twilio | mock | etc';

create trigger whatsapp_notifications_set_updated_at
  before update on public.whatsapp_notifications
  for each row execute function public.set_updated_at();

create index whatsapp_notifications_partner_idx on public.whatsapp_notifications (partner_id, created_at desc);
create index whatsapp_notifications_sale_idx on public.whatsapp_notifications (sale_id);
create index whatsapp_notifications_status_idx on public.whatsapp_notifications (status);
