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
