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
