import { WeeklyAgenda } from '@/components/weekly-agenda';
import { useWeeklyAgenda } from '@/hooks/use-weekly-agenda';

export function AgendaPage() {
  const { appointments, loading } = useWeeklyAgenda();

  if (loading) return <p>Carregando...</p>;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Agenda da Semana</h1>
      {appointments.length === 0 ? (
        <p className="text-slate-500">Nenhum agendamento esta semana.</p>
      ) : (
        <WeeklyAgenda appointments={appointments} />
      )}
    </div>
  );
}
