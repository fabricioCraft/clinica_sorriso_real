import { DentistRevenueChart } from '@/components/dentist-revenue-chart';
import { useRevenueByDentist } from '@/hooks/use-revenue-by-dentist';

export function FaturamentoPage() {
  const { data, loading } = useRevenueByDentist();

  if (loading) return <p>Carregando...</p>;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Faturamento por Dentista</h1>
      <DentistRevenueChart data={data} />
    </div>
  );
}
