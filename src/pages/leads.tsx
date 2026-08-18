import { LeadTable } from '@/components/lead-table';
import { useLeads } from '@/hooks/use-leads';

export function LeadsPage() {
  const { leads, loading } = useLeads();

  if (loading) return <p>Carregando...</p>;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Leads</h1>
      <LeadTable leads={leads} />
    </div>
  );
}
