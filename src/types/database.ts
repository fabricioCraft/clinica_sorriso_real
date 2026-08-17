export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

// Replace with `supabase gen types` output after Task 4.
export type Database = any;
