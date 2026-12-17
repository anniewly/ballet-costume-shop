import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/** The Storage bucket that holds costume photos, one folder per costume slug. */
export const PHOTO_BUCKET = "costume-photos";

let client: SupabaseClient | null | undefined;

/**
 * The server-side Supabase client, or null when SUPABASE_URL and
 * SUPABASE_SECRET_KEY aren't set (the shop then uses src/data/costumes.json
 * and keeps test orders only in the browser). The secret key bypasses row
 * level security, so this must never be imported by client components.
 */
export function getSupabase(): SupabaseClient | null {
  if (client === undefined) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SECRET_KEY;
    client = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
  }
  return client;
}
