# Design do MVP — Painel Sorriso Real

**Data:** 17/08/2026  
**Escopo:** MVP (features Must do PRD v1.0)  
**Stack:** Next.js 14+ (App Router) + TypeScript + Tailwind CSS + shadcn/ui + Supabase  
**Deploy:** Easypanel (Docker / Docker Compose)  

## 1. Objetivo do MVP

Entregar um painel web com login, visão geral de KPIs, agenda da semana, mini-CRM de leads e faturamento por dentista, alimentado pelos dados que a automação n8n + Supabase já coleta.

## 2. Decisões-chave

- **Abordagem:** MVP incremental por feature (schema mínimo + telas Must, depois evoluímos para Should/Could).
- **Modelagem:** clínica única no MVP. Não há `clinic_id`/`tenant_id` por enquanto.
- **Segurança:** autenticação e controle de papel no frontend, sem RLS complexo no MVP. RLS e policies entram na v1.1.
- **Deploy:** Easypanel, com Next.js em modo `standalone` via Dockerfile/Compose.
- **Status do agendamento:** o painel reflete o status existente; a rotina de atualização (manual/automática) será definida depois.

## 3. Schema do banco

### Tabelas já existentes (reutilizadas)

#### `public.clinica_sorriso_atendimento`
- `id` serial PK
- `session_id` varchar(255) not null
- `message` jsonb not null

Usada como log de conversas para métricas da IA (v1.1).

#### `public.clinica_sorriso_leads`
- `id` uuid PK default gen_random_uuid()
- `nome` text
- `numero` text unique not null
- `created_at` timestamptz default now()
- `pausarIA` boolean

**Colunas a adicionar no MVP:**
- `origem` text — Instagram, indicação, Google, outros
- `etapa` text — novo, qualificado, agendado, confirmado, compareceu, perdido
- `ultimo_contato` timestamptz
- `criado_por` text — IA, manual, recepcao
- `updated_at` timestamptz

### Novas tabelas

#### `profiles`
- `id` uuid PK
- `email` text not null
- `role` text not null — `admin` | `recepcao`
- `created_at` timestamptz default now()

#### `dentistas`
- `id` uuid PK default gen_random_uuid()
- `nome` text not null
- `especialidade` text
- `ativo` boolean default true
- `created_at` timestamptz default now()

#### `procedimentos`
- `id` uuid PK default gen_random_uuid()
- `nome` text not null
- `categoria` text
- `valor_referencia` numeric
- `created_at` timestamptz default now()

#### `agendamentos`
- `id` uuid PK default gen_random_uuid()
- `lead_id` uuid → `clinica_sorriso_leads(id)`
- `dentista_id` uuid → `dentistas(id)`
- `procedimento_id` uuid → `procedimentos(id)`
- `data_hora` timestamptz not null
- `valor` numeric
- `status` text — agendado, confirmado, realizado, no_show, remarcado
- `origem` text
- `criado_por` text — IA, manual, recepcao
- `created_at` timestamptz default now()
- `updated_at` timestamptz default now()

### Índices recomendados
- `agendamentos(data_hora)`
- `agendamentos(status)`
- `agendamentos(dentista_id)`
- `clinica_sorriso_leads(etapa)`
- `clinica_sorriso_leads(ultimo_contato)`

## 4. Autenticação e permissões

- Login por e-mail/senha via Supabase Auth.
- Sessão persistente via cookie.
- Middleware Next.js redireciona usuários não autenticados para `/login`.
- Componente `RoleGate` controla visibilidade de rotas e componentes:
  - `admin`: acesso total (dashboard, faturamento, agenda, leads).
  - `recepcao`: acesso apenas a agenda e leads.
- No MVP, queries usam service_role no server-side; o filtro por papel é feito na UI.

## 5. Fluxo de dados

- Server Components carregam dados do Supabase no servidor.
- Views/Materialized views no Supabase para agregados de KPIs e faturamento.
- Client Components para interatividade: filtros de período, busca de leads, ordenação.
- Cache: revalidate curto (60s) para leads e agendamentos; refresh manual quando necessário.
- Tipagem gerada via `supabase gen types`.

## 6. Páginas e componentes

### Páginas
- `/login` — tela de login
- `/dashboard` — visão geral de KPIs (admin)
- `/agenda` — agenda da semana (admin + recepção)
- `/leads` — mini-CRM de leads (admin + recepção)
- `/faturamento` — faturamento por dentista (admin)

### Componentes principais
- `KpiCard`
- `WeeklyAgenda`
- `LeadTable`
- `DentistRevenueChart`
- `PeriodFilter`
- `AppShell`

### Bibliotecas
- shadcn/ui
- Recharts (gráficos)

## 7. Estrutura de pastas

```
painel-sorriso-real/
├── src/
│   ├── app/
│   │   ├── (auth)/login/page.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── agenda/page.tsx
│   │   ├── leads/page.tsx
│   │   └── faturamento/page.tsx
│   ├── components/
│   ├── lib/
│   │   ├── supabase/
│   │   └── utils.ts
│   └── types/
├── docker/
│   └── Dockerfile
├── docker-compose.yml
├── .env.example
└── package.json
```

## 8. Deploy na Easypanel

- Serviço do tipo Docker Compose ou App com Dockerfile.
- Next.js em modo `standalone`.
- Variáveis de ambiente:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY`
- Build e deploy a cada push.

## 9. Pendências para v1.1

- Implementar RLS e policies no Supabase.
- Filtros de período avançados e customizados.
- Funil de conversão do WhatsApp.
- Métricas da IA (tempo de resposta, % resolvido sem humano, % fora do expediente).
- Origem dos leads (quando o SDR estiver coletando consistentemente).
- Mapa de calor de horários.
- Fila de recall.

## 10. Riscos e mitigações

- Dados incompletos no Supabase → schema validado e tipagem forte no frontend.
- Status de agendamento não atualizado → painel reflete status atual; rotina definida depois.
- Recepção não adotar → agenda do dia como tela inicial para `recepcao`.
