import { createClient } from "@supabase/supabase-js";

// Server-only client with the service-role key. All writes go through
// route handlers using this client (RLS is demo-grade read-only).
export function supabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );
}
