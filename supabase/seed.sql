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
