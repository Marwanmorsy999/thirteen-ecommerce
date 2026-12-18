import { createClient } from "@supabase/supabase-js";

const projectUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const anonymousKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

export const supabase = projectUrl && anonymousKey ? createClient(projectUrl, anonymousKey) : null;

export const isSupabaseConfigured = Boolean(supabase);

export function requireSupabase() {
  if (!supabase) {
    throw new Error("Supabase is not configured. Add the project URL and anon key to .env.local.");
  }
  return supabase;
}
