import { createClient } from '@supabase/supabase-js';

/**
 * Vite exposes only variables prefixed with `VITE_` on `import.meta.env`.
 * The anon key is safe to ship in the bundle as long as Row Level Security is
 * enabled on every table; the service role key must never reach the client.
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables: VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY',
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
