import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { startOfWeek, endOfWeek } from 'date-fns';

export function useWeeklyAgenda(date = new Date()) {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    const start = startOfWeek(date, { weekStartsOn: 1 }).toISOString();
    const end = endOfWeek(date, { weekStartsOn: 1 }).toISOString();

    async function fetch() {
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

      if (!error) setAppointments(data ?? []);
      setLoading(false);
    }

    fetch();
  }, [date]);

  return { appointments, loading };
}
