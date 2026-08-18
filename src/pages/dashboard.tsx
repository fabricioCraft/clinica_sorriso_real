import { KpiCard } from '@/components/kpi-card';
import { useDashboardKPIs } from '@/hooks/use-dashboard-kpis';

export function DashboardPage() {
  const { data, loading } = useDashboardKPIs();
  const currency = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

  if (loading) return <p>Carregando...</p>;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Visão Geral</h1>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Faturamento do mês"
          value={currency.format(data.revenue)}
          subtitle="Status: realizado"
        />
        <KpiCard title="Agendamentos" value={String(data.totalAppointments)} />
        <KpiCard title="Leads novos" value={String(data.totalLeads)} />
        <KpiCard title="Ticket médio" value={currency.format(data.averageTicket)} />
      </div>
    </div>
  );
}
