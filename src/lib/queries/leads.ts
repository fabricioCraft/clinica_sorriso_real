import { createClient } from '@/lib/supabase/server';

export async function getLeads() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('clinica_sorriso_leads')
    .select('*')
    .order('ultimo_contato', { ascending: false });

  if (error) throw error;
  return data ?? [];
}
