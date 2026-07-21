// Feature detection: the app runs fully in "demo mode" (rich seeded data,
// no network) until real keys are present. See ARCHITECTURE.md — demo
// reliability beats everything.

export const hasSupabase = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export const hasSupabaseAdmin = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
);

export const hasOpenAI = Boolean(process.env.OPENAI_API_KEY);
