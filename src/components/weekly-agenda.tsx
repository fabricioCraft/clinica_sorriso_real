'use client';

import { format, parseISO, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';

const statusColors: Record<string, string> = {
  agendado: 'bg-blue-100 text-blue-800',
  confirmado: 'bg-green-100 text-green-800',
  realizado: 'bg-slate-100 text-slate-800',
  no_show: 'bg-red-100 text-red-800',
  remarcado: 'bg-yellow-100 text-yellow-800',
};

const statusLabels: Record<string, string> = {
  agendado: 'Agendado',
  confirmado: 'Confirmado',
  realizado: 'Realizado',
  no_show: 'No-show',
  remarcado: 'Remarcado',
};

export function WeeklyAgenda({ appointments }: { appointments: any[] }) {
  const grouped = appointments.reduce((acc, appointment) => {
    const day = format(parseISO(appointment.data_hora), 'yyyy-MM-dd');
    if (!acc[day]) acc[day] = [];
    acc[day].push(appointment);
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <div className="space-y-6">
      {Object.entries(grouped).map(([day, items]) => {
        const date = parseISO(day);
        return (
          <div key={day}>
            <h3 className={`mb-2 font-semibold ${isToday(date) ? 'text-blue-600' : ''}`}>
              {format(date, "EEEE, dd/MM", { locale: ptBR })}
              {isToday(date) && ' (hoje)'}
            </h3>
            <div className="space-y-2">
              {items.map((a: any) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between rounded border bg-white p-3"
                >
                  <div>
                    <p className="font-medium">{a.lead?.nome ?? 'Não informado'}</p>
                    <p className="text-sm text-slate-500">
                      {a.dentista?.nome ?? 'Não informado'} — {a.procedimento?.nome ?? 'Não informado'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-slate-600">
                      {format(parseISO(a.data_hora), 'HH:mm')}
                    </span>
                    <Badge className={statusColors[a.status] ?? 'bg-gray-100'}>
                      {statusLabels[a.status] ?? a.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
