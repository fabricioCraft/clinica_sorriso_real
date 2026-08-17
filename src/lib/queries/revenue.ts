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
