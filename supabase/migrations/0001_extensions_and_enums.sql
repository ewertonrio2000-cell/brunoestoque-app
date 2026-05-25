-- 0001_extensions_and_enums.sql
-- Extensoes necessarias e enums compartilhados.

create extension if not exists "pgcrypto" with schema "extensions";
create extension if not exists "uuid-ossp" with schema "extensions";

-- Papeis de usuario
create type public.user_role as enum ('owner', 'staff', 'viewer');

-- Origem do produto: estoque proprio ou de parceiro
create type public.product_source as enum ('own', 'partner');

-- Tipos de movimentacao de estoque (audit trail)
create type public.movement_type as enum ('entrada', 'venda', 'ajuste', 'perda', 'devolucao');

-- Canais de venda
create type public.sale_channel as enum ('proprio', 'parceiro');

-- Forma de pagamento
create type public.payment_method as enum ('dinheiro', 'pix', 'credito', 'debito', 'outros');

-- Status da venda
create type public.sale_status as enum ('concluida', 'cancelada', 'devolvida');

-- Status de repasse ao parceiro
create type public.payout_status as enum ('pendente', 'pago', 'cancelado');

-- Status de notificacao WhatsApp
create type public.whatsapp_status as enum ('enviado', 'falhou', 'reenviado', 'pendente');
