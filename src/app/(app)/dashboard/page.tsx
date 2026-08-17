import { KpiCard } from '@/components/kpi-card';
import { getDashboardKPIs } from '@/lib/queries/dashboard';
import { startOfMonth, endOfMonth } from 'date-fns';

export default async function DashboardPage() {
  const now = new Date();
  const period = {
    start: startOfMonth(now).toISOString(),
    end: endOfMonth(now).toISOString(),
  };

  const { revenue, totalAppointments, totalLeads, averageTicket } =
    await getDashboardKPIs(period);

  const currency = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Visão Geral</h1>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Faturamento do mês"
          value={currency.format(revenue)}
          subtitle="Status: realizado"
        />
        <KpiCard title="Agendamentos" value={String(totalAppointments)} />
        <KpiCard title="Leads novos" value={String(totalLeads)} />
        <KpiCard title="Ticket médio" value={currency.format(averageTicket)} />
      </div>
    </div>
  );
}
