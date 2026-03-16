import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/lib/types/database";

export async function createClient() {
  const cookieStore = await cookies();

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Can be ignored when called from Server Components/Actions
          }
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    return { supabase, userId: user.id };
  }

  // No session — create one via anonymous sign-in
  const { data, error } = await supabase.auth.signInAnonymously();

  if (error || !data.user) {
    console.error(
      "Anonymous sign-in failed. Enable it in Supabase: Authentication → Providers → Anonymous Sign-Ins → ON.",
      error?.message
    );
    // Return a fallback so reads still work (RLS will filter by anon key)
    return { supabase, userId: "" };
  }

  return { supabase, userId: data.user.id };
}
