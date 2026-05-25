-- 0007_partner_payouts.sql
-- Repasses devidos ao parceiro.
-- amount_due = soma de (unit_cost + unit_partner_profit) * quantity dos itens da venda.

create table public.partner_payouts (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners(id) on delete restrict,
  sale_id uuid not null references public.sales(id) on delete restrict,
  amount_due numeric(12,2) not null check (amount_due >= 0),
  status public.payout_status not null default 'pendente',
  paid_at timestamptz,
  paid_by uuid references public.profiles(id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint partner_payouts_sale_unique unique (sale_id),
  constraint partner_payouts_paid_consistency check (
    (status = 'pago' and paid_at is not null)
    or (status <> 'pago' and paid_at is null)
  )
);

comment on table public.partner_payouts is 'Repasses devidos ao parceiro. Criado pela RPC create_sale; baixado manualmente em /financeiro/repasses.';
comment on column public.partner_payouts.amount_due is 'Valor devido ao parceiro = soma de (unit_cost + unit_partner_profit) * quantity por item.';

create trigger partner_payouts_set_updated_at
  before update on public.partner_payouts
  for each row execute function public.set_updated_at();

create index partner_payouts_partner_idx on public.partner_payouts (partner_id);
create index partner_payouts_status_idx on public.partner_payouts (status);
create index partner_payouts_created_idx on public.partner_payouts (created_at desc);
