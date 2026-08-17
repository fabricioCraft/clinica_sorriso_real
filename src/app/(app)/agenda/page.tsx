import { getWeeklyAgenda } from '@/lib/queries/agenda';
import { WeeklyAgenda } from '@/components/weekly-agenda';

export default async function AgendaPage() {
  const appointments = await getWeeklyAgenda();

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
