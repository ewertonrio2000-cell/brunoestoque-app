-- 0003_partners.sql
-- Lojas parceiras (ex.: "Loja do Elias") cujos produtos eu revendo.

create table public.partners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact_name text,
  whatsapp_phone text,
  email text,
  notes text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint partners_name_unique unique (name),
  constraint partners_whatsapp_format check (
    whatsapp_phone is null
    or whatsapp_phone ~ '^\+[1-9][0-9]{6,14}$'
  )
);

comment on table public.partners is 'Lojas parceiras com produtos que revendo. Notificadas por WhatsApp a cada venda.';
comment on column public.partners.whatsapp_phone is 'Numero em formato E.164 (ex.: +5521999999999).';

create trigger partners_set_updated_at
  before update on public.partners
  for each row execute function public.set_updated_at();

create index partners_active_idx on public.partners (active) where active = true;
