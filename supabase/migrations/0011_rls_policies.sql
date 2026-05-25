-- 0011_rls_policies.sql
-- Habilita RLS em todas as tabelas e define policies por role.
-- Regras:
--   owner  -> tudo
--   staff  -> ler tudo, criar/editar vendas e movimentos, ajustar estoque, mas NAO excluir produtos/parceiros nem editar settings
--   viewer -> apenas leitura

-- =========================
-- profiles
-- =========================
alter table public.profiles enable row level security;

create policy "profiles: usuario ve seu proprio perfil"
  on public.profiles for select
  to authenticated
  using (id = auth.uid());

create policy "profiles: owner ve todos"
  on public.profiles for select
  to authenticated
  using (public.is_owner());

create policy "profiles: owner gerencia todos"
  on public.profiles for all
  to authenticated
  using (public.is_owner())
  with check (public.is_owner());

-- =========================
-- partners
-- =========================
alter table public.partners enable row level security;

create policy "partners: leitura autenticada"
  on public.partners for select
  to authenticated
  using (public.can_read());

create policy "partners: staff/owner criam"
  on public.partners for insert
  to authenticated
  with check (public.is_staff_or_owner());

create policy "partners: staff/owner atualizam"
  on public.partners for update
  to authenticated
  using (public.is_staff_or_owner())
  with check (public.is_staff_or_owner());

create policy "partners: apenas owner deleta"
  on public.partners for delete
  to authenticated
  using (public.is_owner());

-- =========================
-- products
-- =========================
alter table public.products enable row level security;

create policy "products: leitura autenticada"
  on public.products for select
  to authenticated
  using (public.can_read());

create policy "products: staff/owner criam"
  on public.products for insert
  to authenticated
  with check (public.is_staff_or_owner());

create policy "products: staff/owner atualizam"
  on public.products for update
  to authenticated
  using (public.is_staff_or_owner())
  with check (public.is_staff_or_owner());

create policy "products: apenas owner deleta"
  on public.products for delete
  to authenticated
  using (public.is_owner());

-- =========================
-- inventory
-- =========================
alter table public.inventory enable row level security;

create policy "inventory: leitura autenticada"
  on public.inventory for select
  to authenticated
  using (public.can_read());

-- Insercoes acontecem via trigger (security definer); apenas service_role precisa
create policy "inventory: staff/owner atualizam"
  on public.inventory for update
  to authenticated
  using (public.is_staff_or_owner())
  with check (public.is_staff_or_owner());

-- =========================
-- stock_movements
-- =========================
alter table public.stock_movements enable row level security;

create policy "stock_movements: leitura autenticada"
  on public.stock_movements for select
  to authenticated
  using (public.can_read());

create policy "stock_movements: staff/owner criam"
  on public.stock_movements for insert
  to authenticated
  with check (public.is_staff_or_owner() and user_id = auth.uid());

-- Sem update/delete: log imutavel.

-- =========================
-- sales
-- =========================
alter table public.sales enable row level security;

create policy "sales: leitura autenticada"
  on public.sales for select
  to authenticated
  using (public.can_read());

-- Insercao via RPC create_sale (security definer); UI nao insere direto.
create policy "sales: staff/owner criam"
  on public.sales for insert
  to authenticated
  with check (public.is_staff_or_owner());

create policy "sales: staff/owner atualizam status"
  on public.sales for update
  to authenticated
  using (public.is_staff_or_owner())
  with check (public.is_staff_or_owner());

-- =========================
-- sale_items
-- =========================
alter table public.sale_items enable row level security;

create policy "sale_items: leitura autenticada"
  on public.sale_items for select
  to authenticated
  using (public.can_read());

create policy "sale_items: staff/owner criam"
  on public.sale_items for insert
  to authenticated
  with check (public.is_staff_or_owner());

-- =========================
-- partner_payouts
-- =========================
alter table public.partner_payouts enable row level security;

create policy "partner_payouts: leitura autenticada"
  on public.partner_payouts for select
  to authenticated
  using (public.can_read());

create policy "partner_payouts: staff/owner criam"
  on public.partner_payouts for insert
  to authenticated
  with check (public.is_staff_or_owner());

create policy "partner_payouts: staff/owner atualizam"
  on public.partner_payouts for update
  to authenticated
  using (public.is_staff_or_owner())
  with check (public.is_staff_or_owner());

-- =========================
-- whatsapp_notifications
-- =========================
alter table public.whatsapp_notifications enable row level security;

create policy "whatsapp_notifications: leitura autenticada"
  on public.whatsapp_notifications for select
  to authenticated
  using (public.can_read());

create policy "whatsapp_notifications: staff/owner criam"
  on public.whatsapp_notifications for insert
  to authenticated
  with check (public.is_staff_or_owner());

create policy "whatsapp_notifications: staff/owner atualizam"
  on public.whatsapp_notifications for update
  to authenticated
  using (public.is_staff_or_owner())
  with check (public.is_staff_or_owner());

-- =========================
-- app_settings
-- =========================
alter table public.app_settings enable row level security;

create policy "app_settings: leitura autenticada"
  on public.app_settings for select
  to authenticated
  using (public.can_read());

create policy "app_settings: apenas owner edita"
  on public.app_settings for update
  to authenticated
  using (public.is_owner())
  with check (public.is_owner());

-- =========================
-- audit_logs
-- =========================
alter table public.audit_logs enable row level security;

create policy "audit_logs: apenas owner le"
  on public.audit_logs for select
  to authenticated
  using (public.is_owner());

create policy "audit_logs: insercao via service role"
  on public.audit_logs for insert
  to authenticated
  with check (public.is_staff_or_owner() and user_id = auth.uid());
