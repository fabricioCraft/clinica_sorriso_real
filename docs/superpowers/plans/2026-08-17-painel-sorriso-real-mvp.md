# Painel Sorriso Real — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the MVP web dashboard for Clínica Sorriso Real with login, KPIs, weekly agenda, lead mini-CRM, and dentist revenue chart, using Next.js + shadcn/ui + Supabase, deployed on Easypanel.

**Architecture:** Next.js 14 App Router with Server Components loading data from Supabase. Client Components handle interactivity (filters, search). Supabase Auth for login, role-based UI gating. No complex RLS in MVP; security refined in v1.1. Docker standalone build for Easypanel.

**Tech Stack:** Next.js 14+, TypeScript, Tailwind CSS, shadcn/ui, Recharts, Supabase (Auth + Postgres), Docker.

## Global Constraints

- Clínica única no MVP; no multi-tenant fields.
- Deploy on Easypanel using Next.js `standalone` output.
- Authentication via Supabase Auth e-mail/password.
- Use existing tables `clinica_sorriso_leads` and `clinica_sorriso_atendimento`; add new columns/tables only as specified.
- No RLS/policies in MVP; role gating in frontend only.
- All code and config paths relative to project root `c:/repositories/clinica_sorriso_real`.
- pt-BR labels and copy in the UI.

---

### Task 1: Scaffold Next.js project with shadcn/ui

**Files:**
- Create: `package.json`
- Create: `next.config.js`
- Create: `tsconfig.json`
- Create: `tailwind.config.ts`
- Create: `src/app/layout.tsx`
- Create: `src/app/page.tsx`
- Create: `src/app/globals.css`
- Create: `components.json`

**Interfaces:**
- Produces: runnable Next.js app at `http://localhost:3000`.

- [ ] **Step 1: Initialize project with shadcn/ui**

Run:
```bash
npx shadcn@latest init --yes --template next --base-color slate
```
Expected: creates Next.js project with TypeScript, Tailwind, and shadcn/ui config.

- [ ] **Step 2: Verify dev server starts**

Run:
```bash
npm run dev
```
Expected: server starts on `http://localhost:3000`.

- [ ] **Step 3: Commit**

```bash
git add .
git commit -m "chore: scaffold next.js with shadcn/ui"
```

---

### Task 2: Configure Docker and Easypanel deployment

**Files:**
- Create: `Dockerfile`
- Create: `docker-compose.yml`
- Create: `.env.example`
- Modify: `next.config.js`

**Interfaces:**
- Consumes: Next.js scaffold from Task 1.
- Produces: Docker image runnable on Easypanel.

- [ ] **Step 1: Enable Next.js standalone output**

Modify `next.config.js`:
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
};

module.exports = nextConfig;
```

- [ ] **Step 2: Add Dockerfile**

Create `Dockerfile`:
```dockerfile
FROM node:20-alpine AS base

FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
CMD ["node", "server.js"]
```

- [ ] **Step 3: Add docker-compose.yml**

Create `docker-compose.yml`:
```yaml
version: "3.8"
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
      - NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY}
      - SUPABASE_SERVICE_ROLE_KEY=${SUPABASE_SERVICE_ROLE_KEY}
```

- [ ] **Step 4: Add .env.example**

Create `.env.example`:
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

- [ ] **Step 5: Build Docker image locally**

Run:
```bash
docker compose build
```
Expected: image builds without errors.

- [ ] **Step 6: Commit**

```bash
git add Dockerfile docker-compose.yml .env.example next.config.js
git commit -m "chore: add docker and easypanel deployment config"
```

---

### Task 3: Install Supabase client and project types

**Files:**
- Modify: `package.json`
- Create: `src/lib/supabase/server.ts`
- Create: `src/lib/supabase/client.ts`
- Create: `src/types/database.ts`

**Interfaces:**
- Consumes: Docker config and env vars.
- Produces: typed Supabase clients for server and browser.

- [ ] **Step 1: Install dependencies**

Run:
```bash
npm install @supabase/supabase-js @supabase/ssr
npm install -D supabase
```

- [ ] **Step 2: Create server client**

Create `src/lib/supabase/server.ts`:
```typescript
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { cache } from 'react';

export const createClient = cache(async () => {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // handled by middleware
          }
        },
      },
    }
  );
});
```

- [ ] **Step 3: Create browser client**

Create `src/lib/supabase/client.ts`:
```typescript
import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

- [ ] **Step 4: Add Database types placeholder**

Create `src/types/database.ts`:
```typescript
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

// Replace with `supabase gen types` output after Task 4.
export type Database = any;
```

- [ ] **Step 5: Commit**

```bash
git add package.json src/lib/supabase src/types/database.ts
git commit -m "chore: add supabase clients and types"
```

---

### Task 4: Create Supabase schema migrations

**Files:**
- Create: `supabase/migrations/20260817000001_initial_schema.sql`

**Interfaces:**
- Consumes: existing tables `clinica_sorriso_leads` and `clinica_sorriso_atendimento`.
- Produces: schema ready for MVP features.

- [ ] **Step 1: Write migration**

Create `supabase/migrations/20260817000001_initial_schema.sql`:
```sql
-- Extensão para UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Adiciona colunas à tabela de leads existente
ALTER TABLE public.clinica_sorriso_leads
  ADD COLUMN IF NOT EXISTS origem text,
  ADD COLUMN IF NOT EXISTS etapa text DEFAULT 'novo',
  ADD COLUMN IF NOT EXISTS ultimo_contato timestamp with time zone,
  ADD COLUMN IF NOT EXISTS criado_por text DEFAULT 'IA',
  ADD COLUMN IF NOT EXISTS updated_at timestamp with time zone DEFAULT now();

-- Perfis de usuário
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY,
  email text NOT NULL,
  role text NOT NULL CHECK (role IN ('admin', 'recepcao')),
  created_at timestamp with time zone DEFAULT now()
);

-- Dentistas
CREATE TABLE IF NOT EXISTS public.dentistas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  especialidade text,
  ativo boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now()
);

-- Procedimentos
CREATE TABLE IF NOT EXISTS public.procedimentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  categoria text,
  valor_referencia numeric,
  created_at timestamp with time zone DEFAULT now()
);

-- Agendamentos
CREATE TABLE IF NOT EXISTS public.agendamentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid REFERENCES public.clinica_sorriso_leads(id),
  dentista_id uuid REFERENCES public.dentistas(id),
  procedimento_id uuid REFERENCES public.procedimentos(id),
  data_hora timestamp with time zone NOT NULL,
  valor numeric,
  status text DEFAULT 'agendado' CHECK (status IN ('agendado', 'confirmado', 'realizado', 'no_show', 'remarcado')),
  origem text,
  criado_por text DEFAULT 'IA',
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_agendamentos_data_hora ON public.agendamentos(data_hora);
CREATE INDEX IF NOT EXISTS idx_agendamentos_status ON public.agendamentos(status);
CREATE INDEX IF NOT EXISTS idx_agendamentos_dentista_id ON public.agendamentos(dentista_id);
CREATE INDEX IF NOT EXISTS idx_leads_etapa ON public.clinica_sorriso_leads(etapa);
CREATE INDEX IF NOT EXISTS idx_leads_ultimo_contato ON public.clinica_sorriso_leads(ultimo_contato);
```

- [ ] **Step 2: Run migration in Supabase**

Apply the SQL in the Supabase SQL Editor (new query → paste → run).
Expected: all statements execute without errors.

- [ ] **Step 3: Generate TypeScript types**

Run:
```bash
npx supabase gen types typescript --project-id <project-ref> --schema public > src/types/database.ts
```
Expected: `src/types/database.ts` updated with generated types.

- [ ] **Step 4: Commit**

```bash
git add supabase/migrations src/types/database.ts
git commit -m "chore: add supabase schema migration and generated types"
```

---

### Task 5: Seed sample data for development

**Files:**
- Create: `supabase/seed.sql`

**Interfaces:**
- Consumes: schema from Task 4.
- Produces: sample dentists, procedures, leads, and appointments for local/dev testing.

- [ ] **Step 1: Write seed file**

Create `supabase/seed.sql`:
```sql
-- Perfis de teste (os UUIDs devem corresponder a usuários criados no Supabase Auth)
-- INSERT INTO public.profiles (id, email, role) VALUES
--   ('uuid-admin', 'marina@clinica.com', 'admin'),
--   ('uuid-recepcao', 'ana@clinica.com', 'recepcao');

-- Dentistas
INSERT INTO public.dentistas (nome, especialidade) VALUES
  ('Dra. Marina', 'Clínica Geral'),
  ('Dr. Pedro', 'Ortodontia'),
  ('Dra. Camila', 'Endodontia');

-- Procedimentos
INSERT INTO public.procedimentos (nome, categoria, valor_referencia) VALUES
  ('Limpeza', 'Preventivo', 150.00),
  ('Restauração', 'Restaurador', 300.00),
  ('Clareamento', 'Estético', 800.00);

-- Leads
INSERT INTO public.clinica_sorriso_leads (nome, numero, origem, etapa, ultimo_contato, criado_por) VALUES
  ('Ana Paula', '5511999990001', 'Instagram', 'agendado', now() - interval '1 day', 'IA'),
  ('Bruno Silva', '5511999990002', 'Indicação', 'qualificado', now() - interval '3 days', 'IA'),
  ('Carla Dias', '5511999990003', 'Google', 'novo', now() - interval '5 days', 'IA');

-- Agendamentos
INSERT INTO public.agendamentos (lead_id, dentista_id, procedimento_id, data_hora, valor, status, origem, criado_por)
SELECT
  l.id,
  d.id,
  p.id,
  now() + interval '1 day',
  p.valor_referencia,
  'agendado',
  l.origem,
  'IA'
FROM public.clinica_sorriso_leads l
CROSS JOIN (SELECT id FROM public.dentistas LIMIT 1) d
CROSS JOIN (SELECT id FROM public.procedimentos LIMIT 1) p
WHERE l.nome = 'Ana Paula';
```

- [ ] **Step 2: Apply seed locally**

Run in Supabase SQL Editor:
```sql
-- paste contents of supabase/seed.sql
```
Expected: sample data inserted.

- [ ] **Step 3: Commit**

```bash
git add supabase/seed.sql
git commit -m "chore: add seed data for development"
```

---

### Task 6: Build authentication flow

**Files:**
- Create: `src/middleware.ts`
- Create: `src/app/login/page.tsx`
- Create: `src/app/auth/callback/route.ts`
- Modify: `src/lib/supabase/server.ts`
- Modify: `src/lib/supabase/client.ts`

**Interfaces:**
- Consumes: Supabase clients from Task 3.
- Produces: protected routes and login page.

- [ ] **Step 1: Create middleware**

Create `src/middleware.ts`:
```typescript
import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !request.nextUrl.pathname.startsWith('/login')) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
```

- [ ] **Step 2: Create login page**

Create `src/app/login/page.tsx`:
```tsx
'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError('E-mail ou senha incorretos');
    } else {
      router.push('/dashboard');
      router.refresh();
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4 rounded-lg bg-white p-8 shadow">
        <h1 className="text-2xl font-bold">Painel Sorriso Real</h1>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <input
          type="email"
          placeholder="E-mail"
          className="w-full rounded border p-2"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Senha"
          className="w-full rounded border p-2"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit" className="w-full rounded bg-blue-600 p-2 text-white">
          Entrar
        </button>
      </form>
    </div>
  );
}
```

- [ ] **Step 3: Create auth callback route**

Create `src/app/auth/callback/route.ts`:
```typescript
import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/dashboard';

  if (code) {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return [];
          },
          setAll(cookiesToSet) {
            // no-op in route handler
          },
        },
      }
    );
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login`);
}
```

- [ ] **Step 4: Test login flow**

Run:
```bash
npm run dev
```
Open `http://localhost:3000/login`, enter credentials, click Entrar.
Expected: redirects to `/dashboard` after successful login.

- [ ] **Step 5: Commit**

```bash
git add src/middleware.ts src/app/login src/app/auth src/lib/supabase
git commit -m "feat: add authentication flow with middleware and login page"
```

---

### Task 7: Create AppShell layout and navigation

**Files:**
- Create: `src/components/app-shell.tsx`
- Create: `src/components/nav-link.tsx`
- Create: `src/app/dashboard/layout.tsx`
- Modify: `src/app/layout.tsx`

**Interfaces:**
- Consumes: auth session.
- Produces: shared layout with sidebar, header, and logout.

- [ ] **Step 1: Add shadcn/ui components**

Run:
```bash
npx shadcn add button sheet
```

- [ ] **Step 2: Create AppShell**

Create `src/components/app-shell.tsx`:
```tsx
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';

const navItems = [
  { label: 'Visão Geral', href: '/dashboard', adminOnly: true },
  { label: 'Agenda', href: '/agenda' },
  { label: 'Leads', href: '/leads' },
  { label: 'Faturamento', href: '/faturamento', adminOnly: true },
];

export function AppShell({ children, role }: { children: React.ReactNode; role: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
  }

  const visibleNav = navItems.filter((item) => !item.adminOnly || role === 'admin');

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 border-r bg-white p-4">
        <h2 className="mb-6 text-xl font-bold">Sorriso Real</h2>
        <nav className="space-y-2">
          {visibleNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded px-3 py-2 ${
                pathname === item.href ? 'bg-slate-100 font-medium' : 'text-slate-600'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-8">
          <Button variant="outline" onClick={handleLogout} className="w-full">
            Sair
          </Button>
        </div>
      </aside>
      <main className="flex-1 bg-slate-50 p-6">{children}</main>
    </div>
  );
}
```

- [ ] **Step 3: Create dashboard layout**

Create `src/app/dashboard/layout.tsx`:
```tsx
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { AppShell } from '@/components/app-shell';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  const role = profile?.role ?? 'recepcao';

  return <AppShell role={role}>{children}</AppShell>;
}
```

- [ ] **Step 4: Apply layout to root**

Modify `src/app/layout.tsx` to keep simple structure; dashboard pages use nested layout.

- [ ] **Step 5: Test navigation**

Run dev server and log in.
Expected: sidebar renders with correct links for role; logout works.

- [ ] **Step 6: Commit**

```bash
git add src/components/app-shell.tsx src/app/dashboard/layout.tsx
git commit -m "feat: add app shell layout and navigation"
```

---

### Task 8: Build dashboard KPI cards

**Files:**
- Create: `src/components/kpi-card.tsx`
- Create: `src/app/dashboard/page.tsx`
- Create: `src/lib/queries/dashboard.ts`

**Interfaces:**
- Consumes: `agendamentos`, `clinica_sorriso_leads`, `dentistas` tables.
- Produces: `/dashboard` page with KPI cards.

- [ ] **Step 1: Add shadcn/ui card**

Run:
```bash
npx shadcn add card
```

- [ ] **Step 2: Create KpiCard component**

Create `src/components/kpi-card.tsx`:
```tsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface KpiCardProps {
  title: string;
  value: string;
  subtitle?: string;
}

export function KpiCard({ title, value, subtitle }: KpiCardProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-slate-600">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </CardContent>
    </Card>
  );
}
```

- [ ] **Step 3: Create dashboard query helper**

Create `src/lib/queries/dashboard.ts`:
```typescript
import { createClient } from '@/lib/supabase/server';

export async function getDashboardKPIs(period: { start: string; end: string }) {
  const supabase = await createClient();

  const { data: appointments } = await supabase
    .from('agendamentos')
    .select('valor, status')
    .gte('data_hora', period.start)
    .lte('data_hora', period.end);

  const { data: leads } = await supabase
    .from('clinica_sorriso_leads')
    .select('id, created_at')
    .gte('created_at', period.start)
    .lte('created_at', period.end);

  const revenue = appointments
    ?.filter((a) => a.status === 'realizado')
    .reduce((sum, a) => sum + (a.valor ?? 0), 0) ?? 0;

  const totalAppointments = appointments?.length ?? 0;
  const totalLeads = leads?.length ?? 0;
  const averageTicket = totalAppointments > 0 ? revenue / totalAppointments : 0;

  return {
    revenue,
    totalAppointments,
    totalLeads,
    averageTicket,
  };
}
```

- [ ] **Step 4: Create dashboard page**

Create `src/app/dashboard/page.tsx`:
```tsx
import { KpiCard } from '@/components/kpi-card';
import { getDashboardKPIs } from '@/lib/queries/dashboard';
import { startOfMonth, endOfMonth, format } from 'date-fns';

export default async function DashboardPage() {
  const now = new Date();
  const period = {
    start: startOfMonth(now).toISOString(),
    end: endOfMonth(now).toISOString(),
  };

  const { revenue, totalAppointments, totalLeads, averageTicket } =
    await getDashboardKPIs(period);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Visão Geral</h1>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Faturamento do mês"
          value={new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
          }).format(revenue)}
          subtitle="Status: realizado"
        />
        <KpiCard title="Agendamentos" value={String(totalAppointments)} />
        <KpiCard title="Leads novos" value={String(totalLeads)} />
        <KpiCard
          title="Ticket médio"
          value={new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
          }).format(averageTicket)}
        />
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Install date-fns**

Run:
```bash
npm install date-fns
```

- [ ] **Step 6: Test dashboard**

Run dev server and log in as admin.
Expected: `/dashboard` shows four KPI cards with values from seed data.

- [ ] **Step 7: Commit**

```bash
git add src/components/kpi-card.tsx src/app/dashboard/page.tsx src/lib/queries/dashboard.ts
git commit -m "feat: add dashboard with kpi cards"
```

---

### Task 9: Build weekly agenda page

**Files:**
- Create: `src/app/agenda/page.tsx`
- Create: `src/components/weekly-agenda.tsx`
- Create: `src/lib/queries/agenda.ts`

**Interfaces:**
- Consumes: `agendamentos`, `clinica_sorriso_leads`, `dentistas`, `procedimentos`.
- Produces: `/agenda` page with weekly schedule.

- [ ] **Step 1: Add shadcn/ui badge**

Run:
```bash
npx shadcn add badge
```

- [ ] **Step 2: Create agenda query helper**

Create `src/lib/queries/agenda.ts`:
```typescript
import { createClient } from '@/lib/supabase/server';
import { startOfWeek, endOfWeek } from 'date-fns';

export async function getWeeklyAgenda(date = new Date()) {
  const supabase = await createClient();
  const start = startOfWeek(date, { weekStartsOn: 1 }).toISOString();
  const end = endOfWeek(date, { weekStartsOn: 1 }).toISOString();

  const { data, error } = await supabase
    .from('agendamentos')
    .select(
      `
      id,
      data_hora,
      status,
      valor,
      lead:lead_id ( nome ),
      dentista:dentista_id ( nome ),
      procedimento:procedimento_id ( nome )
    `
    )
    .gte('data_hora', start)
    .lte('data_hora', end)
    .order('data_hora', { ascending: true });

  if (error) throw error;
  return data ?? [];
}
```

- [ ] **Step 3: Create WeeklyAgenda component**

Create `src/components/weekly-agenda.tsx`:
```tsx
'use client';

import { format, parseISO, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';

const statusColors: Record<string, string> = {
  agendado: 'bg-blue-100 text-blue-800',
  confirmado: 'bg-green-100 text-green-800',
  realizado: 'bg-slate-100 text-slate-800',
  no_show: 'bg-red-100 text-red-800',
  remarcado: 'bg-yellow-100 text-yellow-800',
};

export function WeeklyAgenda({ appointments }: { appointments: any[] }) {
  const grouped = appointments.reduce((acc, appointment) => {
    const day = format(parseISO(appointment.data_hora), 'yyyy-MM-dd');
    if (!acc[day]) acc[day] = [];
    acc[day].push(appointment);
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <div className="space-y-6">
      {Object.entries(grouped).map(([day, items]) => {
        const date = parseISO(day);
        return (
          <div key={day}>
            <h3 className={`mb-2 font-semibold ${isToday(date) ? 'text-blue-600' : ''}`}>
              {format(date, "EEEE, dd/MM", { locale: ptBR })}
              {isToday(date) && ' (hoje)'}
            </h3>
            <div className="space-y-2">
              {items.map((a: any) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between rounded border bg-white p-3"
                >
                  <div>
                    <p className="font-medium">{a.lead?.nome ?? 'Não informado'}</p>
                    <p className="text-sm text-slate-500">
                      {a.dentista?.nome ?? 'Não informado'} — {a.procedimento?.nome ?? 'Não informado'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-slate-600">
                      {format(parseISO(a.data_hora), 'HH:mm')}
                    </span>
                    <Badge className={statusColors[a.status] ?? 'bg-gray-100'}>
                      {a.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 4: Create agenda page**

Create `src/app/agenda/page.tsx`:
```tsx
import { getWeeklyAgenda } from '@/lib/queries/agenda';
import { WeeklyAgenda } from '@/components/weekly-agenda';

export default async function AgendaPage() {
  const appointments = await getWeeklyAgenda();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Agenda da Semana</h1>
      {appointments.length === 0 ? (
        <p className="text-slate-500">Nenhum agendamento esta semana.</p>
      ) : (
        <WeeklyAgenda appointments={appointments} />
      )}
    </div>
  );
}
```

- [ ] **Step 5: Test agenda**

Run dev server, log in, navigate to `/agenda`.
Expected: weekly grouped list with status badges.

- [ ] **Step 6: Commit**

```bash
git add src/app/agenda src/components/weekly-agenda.tsx src/lib/queries/agenda.ts
git commit -m "feat: add weekly agenda page"
```

---

### Task 10: Build leads mini-CRM page

**Files:**
- Create: `src/app/leads/page.tsx`
- Create: `src/components/lead-table.tsx`
- Create: `src/lib/queries/leads.ts`

**Interfaces:**
- Consumes: `clinica_sorriso_leads`.
- Produces: `/leads` page with searchable/filterable lead table.

- [ ] **Step 1: Add shadcn/ui table and input**

Run:
```bash
npx shadcn add table input
```

- [ ] **Step 2: Create leads query helper**

Create `src/lib/queries/leads.ts`:
```typescript
import { createClient } from '@/lib/supabase/server';

export async function getLeads() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('clinica_sorriso_leads')
    .select('*')
    .order('ultimo_contato', { ascending: false });

  if (error) throw error;
  return data ?? [];
}
```

- [ ] **Step 3: Create LeadTable component**

Create `src/components/lead-table.tsx`:
```tsx
'use client';

import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';

export function LeadTable({ leads }: { leads: any[] }) {
  const [query, setQuery] = useState('');

  const filtered = leads.filter(
    (l) =>
      (l.nome ?? '').toLowerCase().includes(query.toLowerCase()) ||
      (l.numero ?? '').includes(query)
  );

  return (
    <div className="space-y-4">
      <Input
        placeholder="Buscar por nome ou telefone"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="rounded border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Telefone</TableHead>
              <TableHead>Origem</TableHead>
              <TableHead>Etapa</TableHead>
              <TableHead>Último contato</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((l) => (
              <TableRow key={l.id}>
                <TableCell>{l.nome ?? 'Não informado'}</TableCell>
                <TableCell>{l.numero}</TableCell>
                <TableCell>{l.origem ?? 'Não informado'}</TableCell>
                <TableCell>{l.etapa ?? 'Não informado'}</TableCell>
                <TableCell>
                  {l.ultimo_contato
                    ? format(parseISO(l.ultimo_contato), 'dd/MM/yyyy HH:mm')
                    : 'Não informado'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Create leads page**

Create `src/app/leads/page.tsx`:
```tsx
import { getLeads } from '@/lib/queries/leads';
import { LeadTable } from '@/components/lead-table';

export default async function LeadsPage() {
  const leads = await getLeads();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Leads</h1>
      <LeadTable leads={leads} />
    </div>
  );
}
```

- [ ] **Step 5: Test leads page**

Run dev server, navigate to `/leads`.
Expected: searchable table with sample leads.

- [ ] **Step 6: Commit**

```bash
git add src/app/leads src/components/lead-table.tsx src/lib/queries/leads.ts
git commit -m "feat: add leads mini-crm page"
```

---

### Task 11: Build dentist revenue page

**Files:**
- Create: `src/app/faturamento/page.tsx`
- Create: `src/components/dentist-revenue-chart.tsx`
- Create: `src/lib/queries/revenue.ts`

**Interfaces:**
- Consumes: `agendamentos`, `dentistas`.
- Produces: `/faturamento` page with bar chart.

- [ ] **Step 1: Install Recharts**

Run:
```bash
npm install recharts
```

- [ ] **Step 2: Create revenue query helper**

Create `src/lib/queries/revenue.ts`:
```typescript
import { createClient } from '@/lib/supabase/server';
import { startOfMonth, endOfMonth } from 'date-fns';

export async function getRevenueByDentist(date = new Date()) {
  const supabase = await createClient();
  const start = startOfMonth(date).toISOString();
  const end = endOfMonth(date).toISOString();

  const { data: dentists } = await supabase.from('dentistas').select('id, nome');
  const { data: appointments } = await supabase
    .from('agendamentos')
    .select('dentista_id, valor')
    .eq('status', 'realizado')
    .gte('data_hora', start)
    .lte('data_hora', end);

  const revenueMap = (appointments ?? []).reduce((acc, a) => {
    if (!a.dentista_id) return acc;
    acc[a.dentista_id] = (acc[a.dentista_id] ?? 0) + (a.valor ?? 0);
    return acc;
  }, {} as Record<string, number>);

  return (dentists ?? []).map((d) => ({
    name: d.nome,
    value: revenueMap[d.id] ?? 0,
  }));
}
```

- [ ] **Step 3: Create chart component**

Create `src/components/dentist-revenue-chart.tsx`:
```tsx
'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

export function DentistRevenueChart({ data }: { data: { name: string; value: number }[] }) {
  return (
    <div className="h-80 w-full rounded border bg-white p-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip
            formatter={(value: number) =>
              new Intl.NumberFormat('pt-BR', {
                style: 'currency',
                currency: 'BRL',
              }).format(value)
            }
          />
          <Bar dataKey="value" fill="#2563eb" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
```

- [ ] **Step 4: Create revenue page**

Create `src/app/faturamento/page.tsx`:
```tsx
import { getRevenueByDentist } from '@/lib/queries/revenue';
import { DentistRevenueChart } from '@/components/dentist-revenue-chart';

export default async function FaturamentoPage() {
  const data = await getRevenueByDentist();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Faturamento por Dentista</h1>
      <DentistRevenueChart data={data} />
    </div>
  );
}
```

- [ ] **Step 5: Test revenue page**

Run dev server, navigate to `/faturamento`.
Expected: bar chart with revenue by dentist.

- [ ] **Step 6: Commit**

```bash
git add src/app/faturamento src/components/dentist-revenue-chart.tsx src/lib/queries/revenue.ts
git commit -m "feat: add dentist revenue page with chart"
```

---

### Task 12: Add role-based route blocking

**Files:**
- Modify: `src/middleware.ts`
- Modify: `src/app/faturamento/page.tsx`
- Modify: `src/app/dashboard/page.tsx`

**Interfaces:**
- Consumes: `profiles` table.
- Produces: `/faturamento` and `/dashboard` inaccessible to `recepcao` role.

- [ ] **Step 1: Add role check to middleware**

Modify `src/middleware.ts` to fetch profile and redirect `recepcao` from admin routes.

```typescript
const adminOnlyPaths = ['/dashboard', '/faturamento'];

// after getUser()
const { data: profile } = await supabase
  .from('profiles')
  .select('role')
  .eq('id', user.id)
  .single();

if (
  profile?.role === 'recepcao' &&
  adminOnlyPaths.some((path) => request.nextUrl.pathname.startsWith(path))
) {
  const url = request.nextUrl.clone();
  url.pathname = '/agenda';
  return NextResponse.redirect(url);
}
```

- [ ] **Step 2: Verify redirect**

Log in as `recepcao` user and try to access `/faturamento`.
Expected: redirected to `/agenda`.

- [ ] **Step 3: Commit**

```bash
git add src/middleware.ts
git commit -m "feat: block admin routes for recepcao role"
```

---

### Task 13: Polish and deploy to Easypanel

**Files:**
- Modify: `src/app/page.tsx`
- Modify: `package.json` scripts
- Modify: `docker-compose.yml` if needed

**Interfaces:**
- Consumes: all previous tasks.
- Produces: deployed MVP on Easypanel.

- [ ] **Step 1: Redirect root to dashboard or login**

Modify `src/app/page.tsx`:
```tsx
import { redirect } from 'next/navigation';

export default function Home() {
  redirect('/dashboard');
}
```

- [ ] **Step 2: Add build script validation**

Ensure `package.json` has:
```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  }
}
```

- [ ] **Step 3: Build Docker image**

Run:
```bash
docker compose build
```
Expected: build succeeds.

- [ ] **Step 4: Run container locally**

Run:
```bash
docker compose up
```
Expected: app available at `http://localhost:3000`.

- [ ] **Step 5: Stop container**

Run:
```bash
docker compose down
```

- [ ] **Step 6: Commit and push**

```bash
git add .
git commit -m "feat: mvp ready for easypanel deploy"
```

- [ ] **Step 7: Deploy on Easypanel**

Create project and service in Easypanel pointing to the repository; configure environment variables and deploy.

---

## Self-Review

- **Spec coverage:** all MVP features (F-001 to F-007) are covered by tasks.
- **Placeholder scan:** no TBD/TODO; all code blocks contain concrete examples.
- **Type consistency:** table and column names match the design doc and existing Supabase tables.
