import { getLeads } from '@/lib/queries/leads';
import { LeadTable } from '@/components/lead-table';

export default async function LeadsPage() {
  const leads = await getLeads();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Leads</h1>
      <LeadTable leads={leads} />
    </div>
  );
}
