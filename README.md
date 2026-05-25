# Estoque App

Sistema web de gestão de estoque com controle financeiro e notificação automática
via WhatsApp para lojas parceiras.

- **Dois mundos de estoque**: produtos próprios (com `cost` + `my_profit`) e
  produtos de parceiros (com `cost` + `partner_profit` + `my_profit`).
- **Preço de venda calculado pelo banco** (`GENERATED` column) — nunca digitado.
- **Vendas em transação atômica** via RPC `create_sale` (PL/pgSQL): valida
  estoque, baixa inventário, gera audit trail, cria repasse e dispara WhatsApp.
- **Devolução / cancelamento** via RPC `revert_sale`: reabastece estoque, cancela
  repasse, notifica o parceiro.
- **RLS por papel**: `owner` faz tudo, `staff` opera vendas/estoque, `viewer` só lê.

## Stack

- Next.js 16 (App Router) + TypeScript strict
- Tailwind v4 + shadcn/ui (base-ui)
- Supabase (Postgres + Auth + RLS + Realtime)
- Zod + React Hook Form
- TanStack Query
- Twilio (WhatsApp) — com adapter `WhatsAppProvider` substituível
- Recharts
- Vitest

## Setup

### 1. Variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha.

### 2. Supabase

Você precisa de um projeto Supabase. Duas opções:

**Local (Docker):**

```bash
npm i -g supabase
supabase start             # sobe Postgres + Studio em portas 54321/54323
supabase db reset          # aplica todas as migrations
psql "$SUPABASE_DB_URL" -f supabase/seed.sql   # popula dados de exemplo
```

**Cloud (supabase.com):**

1. Crie um projeto novo em https://supabase.com/dashboard.
2. Copie as chaves de `Project Settings > API` para `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
3. Pegue a string de conexão Postgres em `Project Settings > Database` e
   coloque em `SUPABASE_DB_URL`.
4. Linke o CLI ao projeto remoto e suba o schema:
   ```bash
   supabase link --project-ref SEU_REF
   supabase db push
   ```
5. (Opcional) Aplique o seed:
   ```bash
   psql "$SUPABASE_DB_URL" -f supabase/seed.sql
   ```
6. **Crie o primeiro usuário owner** pelo Studio em `Authentication > Users >
   Add user` (signup público está desativado por padrão). O trigger
   `handle_new_user` o promoverá automaticamente a `owner` por ser o primeiro.

### 3. Gerar tipos TypeScript

Sempre que mudar o schema:

```bash
npm run db:types         # projeto remoto linkado
npm run db:types:local   # se estiver usando supabase start
```

### 4. WhatsApp (Twilio)

1. Crie uma conta em https://www.twilio.com.
2. Habilite o **WhatsApp Sandbox** em
   `Messaging > Try it out > Send a WhatsApp message`.
3. Copie o `Account SID`, `Auth Token` e o número do sandbox para `.env.local`:
   ```env
   WHATSAPP_PROVIDER="twilio"
   TWILIO_ACCOUNT_SID="ACxxxxxxxx..."
   TWILIO_AUTH_TOKEN="xxxxxxxxx..."
   TWILIO_WHATSAPP_FROM="whatsapp:+14155238886"
   ```
4. **Sandbox limita** os destinatários: cada parceiro precisa enviar uma
   mensagem com o código de opt-in para o número do sandbox antes de receber
   notificações.

Em desenvolvimento, deixe `WHATSAPP_PROVIDER="mock"` e a mensagem será apenas
logada no console.

### 5. Rodar o app

```bash
npm install
npm run dev
```

Abra http://localhost:3000.

## Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` | Build de produção |
| `npm run start` | Server de produção |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest (regras críticas) |
| `npm run db:types` | Gera tipos do Supabase (remoto) |
| `npm run db:push` | Aplica migrations |
| `npm run db:reset` | Reseta banco (apenas local) |
| `npm run format` | Prettier write |

## Estrutura

```
src/
  app/
    (auth)/                  -> login, recuperar e atualizar senha
    (app)/                   -> rotas protegidas (sidebar + header)
      dashboard/
      produtos/
      parceiros/
      estoque/proprio/
      estoque/parceiros/[partnerId]/
      vendas/
        nova/                -> PDV (coração do sistema)
        [id]/                -> detalhe, recibo, devolução
      financeiro/
        repasses/
        relatorios/
      configuracoes/
        whatsapp/
        equipe/
    actions/                 -> Server Actions com Zod + RLS
    auth/callback/route.ts   -> exchange code -> session
  components/
    ui/                      -> shadcn (base-ui)
    layout/                  -> sidebar, header, theme toggle, user menu
    estoque/                 -> stock adjust dialog
  lib/
    supabase/                -> client / server / admin / middleware
    whatsapp/                -> adapter (mock/twilio) + template render
    schemas/                 -> Zod por entidade
    format.ts                -> BRL, datas, telefone E.164
    auth.ts                  -> requireUser / requireRole
    env.ts                   -> validação de env com Zod
    database.types.ts        -> tipos gerados do Postgres
  providers/                 -> Query + Theme + Toaster
supabase/
  migrations/
    0001_extensions_and_enums.sql
    0002_profiles.sql        -> trigger handle_new_user + helpers de role
    0003_partners.sql
    0004_products_and_inventory.sql
    0005_stock_movements.sql
    0006_sales.sql
    0007_partner_payouts.sql
    0008_whatsapp_notifications.sql
    0009_app_settings.sql
    0010_audit_log.sql
    0011_rls_policies.sql
    0012_rpc_create_sale.sql    -> venda atômica
    0013_rpc_revert_sale.sql    -> devolução/cancelamento atômico
    0014_rpc_helpers_and_realtime.sql
  seed.sql
tests/
  unit/                       -> Vitest puro (sem Supabase)
```

## Modelo de dados (resumo)

- `products.sale_price` é uma `GENERATED COLUMN` (`cost + partner_profit + my_profit`).
- `inventory.quantity` tem CHECK `>= 0`. Toda venda é rejeitada se faltar estoque.
- `sale_items` "snapshota" `unit_cost`, `unit_partner_profit`, `unit_my_profit` e
  `unit_price` no momento da venda — históricos não mudam se o produto for
  reprecificado.
- `partner_payouts.amount_due` = soma de `(unit_cost + unit_partner_profit) *
  quantity` dos itens da venda.
- Toda alteração de inventário gera linha em `stock_movements` (audit trail).
- Devolução marca o repasse como `cancelado` e cria nova `whatsapp_notifications`
  no template de devolução.

## Fluxo de venda (resumo)

1. Usuário escolhe canal (`proprio` | `parceiro`) e, se parceiro, seleciona qual.
2. Busca por nome ou SKU; cada item mostra estoque disponível e (para parceiros)
   a discriminação 3-camadas (custo + lucro parceiro + meu lucro).
3. Carrinho lateral com qty/desconto/forma de pagamento.
4. F8 finaliza; a Server Action chama `rpc.create_sale` com a lista de itens.
5. Em transação: insere `sales`, `sale_items`, decrementa `inventory`, registra
   `stock_movements`, (se parceiro) cria `partner_payouts` e enfileira
   `whatsapp_notifications`. Erro em qualquer ponto faz rollback total.
6. Após o RPC, a Server Action chama o WhatsApp provider e atualiza a notificação
   com status/messageId/response. Falha não invalida a venda — você pode
   reenviar manualmente em `/vendas/[id]`.

## Atalhos do PDV

- `F2` — foca a busca
- `F8` — finaliza a venda
- `Esc` — limpa carrinho (quando nenhum input está focado)

## Testes

```bash
npm test
```

Cobre:

- Formatadores BRL, telefone E.164, datas
- Render do template WhatsApp (todas as variáveis suportadas)
- Cálculos do PDV (subtotal, desconto, amount_due por canal)
- Schemas Zod (partners, products, sales, ajustes de estoque)

Os testes não tocam o banco — para integração com Supabase, rode
`supabase start` local e use o `service_role` em scripts dedicados.

## Deploy (Vercel)

1. Conecte o repositório no Vercel.
2. Defina as variáveis `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
   `SUPABASE_SERVICE_ROLE_KEY`, `WHATSAPP_PROVIDER`, `TWILIO_*`, `NEXT_PUBLIC_APP_URL`.
3. No Supabase, adicione `https://seu-dominio.vercel.app` em
   `Authentication > URL Configuration > Site URL` e nos `Redirect URLs`.

## Observações de segurança

- RLS está habilitado em todas as tabelas.
- `SUPABASE_SERVICE_ROLE_KEY` é usado apenas em `src/lib/supabase/admin.ts`
  e em código marcado com `"server-only"`.
- Inputs validados por Zod tanto no client quanto no server (defense in depth).
- Movimentações de estoque são imutáveis (sem update/delete em
  `stock_movements`).
