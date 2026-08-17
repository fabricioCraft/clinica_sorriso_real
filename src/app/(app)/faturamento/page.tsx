import { getRevenueByDentist } from '@/lib/queries/revenue';
import { DentistRevenueChart } from '@/components/dentist-revenue-chart';

export default async function FaturamentoPage() {
  const data = await getRevenueByDentist();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Faturamento por Dentista</h1>
      <DentistRevenueChart data={data} />
    </div>
  );
}
