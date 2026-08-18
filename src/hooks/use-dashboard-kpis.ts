import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { startOfMonth, endOfMonth } from 'date-fns';

export function useDashboardKPIs(date = new Date()) {
  const [data, setData] = useState({
    revenue: 0,
    totalAppointments: 0,
    totalLeads: 0,
    averageTicket: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    const start = startOfMonth(date).toISOString();
    const end = endOfMonth(date).toISOString();

    async function fetch() {
      const { data: appointments } = await supabase
        .from('agendamentos')
        .select('valor, status')
        .gte('data_hora', start)
        .lte('data_hora', end);

      const { data: leads } = await supabase
        .from('clinica_sorriso_leads')
        .select('id, created_at')
        .gte('created_at', start)
        .lte('created_at', end);

      const revenue = appointments
        ?.filter((a: { status: string; valor: number | null }) => a.status === 'realizado')
        .reduce((sum: number, a: { valor: number | null }) => sum + (a.valor ?? 0), 0) ?? 0;

      const totalAppointments = appointments?.length ?? 0;
      const totalLeads = leads?.length ?? 0;
      const averageTicket = totalAppointments > 0 ? revenue / totalAppointments : 0;

      setData({ revenue, totalAppointments, totalLeads, averageTicket });
      setLoading(false);
    }

    fetch();
  }, [date]);

  return { data, loading };
}
