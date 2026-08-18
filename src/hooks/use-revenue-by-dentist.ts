import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { startOfMonth, endOfMonth } from 'date-fns';

export function useRevenueByDentist(date = new Date()) {
  const [data, setData] = useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    const start = startOfMonth(date).toISOString();
    const end = endOfMonth(date).toISOString();

    async function fetch() {
      const { data: dentists } = await supabase.from('dentistas').select('id, nome');
      const { data: appointments } = await supabase
        .from('agendamentos')
        .select('dentista_id, valor')
        .eq('status', 'realizado')
        .gte('data_hora', start)
        .lte('data_hora', end);

      const revenueMap = (appointments ?? []).reduce(
        (acc: Record<string, number>, a: { dentista_id: string | null; valor: number | null }) => {
          if (!a.dentista_id) return acc;
          acc[a.dentista_id] = (acc[a.dentista_id] ?? 0) + (a.valor ?? 0);
          return acc;
        },
        {}
      );

      setData(
        (dentists ?? []).map((d: { id: string; nome: string }) => ({
          name: d.nome,
          value: revenueMap[d.id] ?? 0,
        }))
      );
      setLoading(false);
    }

    fetch();
  }, [date]);

  return { data, loading };
}
