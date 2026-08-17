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
