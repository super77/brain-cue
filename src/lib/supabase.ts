import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Vite exposes only variables prefixed with `VITE_` on `import.meta.env`.
 * The anon key is safe to ship in the bundle as long as Row Level Security is
 * enabled on every table; the service role key must never reach the client.
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';

/** Variables the build expects; surfaced by the setup hint in the manage view. */
export const REQUIRED_ENV_VARS = [
  'VITE_SUPABASE_URL',
  'VITE_SUPABASE_ANON_KEY',
] as const;

/** False when the site was built without secrets, which is the default for CI. */
export const isSupabaseConfigured =
  supabaseUrl !== '' && supabaseAnonKey !== '';

let client: SupabaseClient | null = null;

/**
 * Returns the shared client, creating it on first use.
 *
 * Creating the client lazily keeps the static build usable without secrets:
 * the browse page is pure demo data and never touches this module, so a
 * missing key stays a manage-view problem instead of a blank page.
 */
export function getSupabaseClient(): SupabaseClient {
  if (!isSupabaseConfigured) {
    throw new Error(
      `Supabase is not configured. Missing: ${REQUIRED_ENV_VARS.join(', ')}`,
    );
  }

  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: true, autoRefreshToken: true },
    });
  }

  return client;
}
