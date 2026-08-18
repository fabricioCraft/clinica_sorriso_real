import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export function useLeads() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    async function fetch() {
      const { data, error } = await supabase
        .from('clinica_sorriso_leads')
        .select('*')
        .order('ultimo_contato', { ascending: false });

      if (!error) setLeads(data ?? []);
      setLoading(false);
    }

    fetch();
  }, []);

  return { leads, loading };
}
