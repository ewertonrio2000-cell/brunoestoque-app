-- 0010_audit_log.sql
-- Log de auditoria geral (alem do stock_movements) para acoes sensiveis:
-- cancelamento, devolucao, alteracao de preco, exclusao, mudanca de role, etc.

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  before_data jsonb,
  after_data jsonb,
  metadata jsonb,
  ip_address text,
  user_agent text,
  created_at timestamptz not null default now()
);

comment on table public.audit_logs is 'Log de auditoria para acoes sensiveis. Insercao apenas via service role/RPCs.';

create index audit_logs_user_idx on public.audit_logs (user_id, created_at desc);
create index audit_logs_entity_idx on public.audit_logs (entity_type, entity_id);
create index audit_logs_action_idx on public.audit_logs (action);
create index audit_logs_created_idx on public.audit_logs (created_at desc);
