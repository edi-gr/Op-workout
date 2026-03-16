import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/lib/types/database";

let clientInstance: ReturnType<typeof createBrowserClient<Database>> | null = null;
let sessionInitialized = false;

export function createClient() {
  if (!clientInstance) {
    clientInstance = createBrowserClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
  }
  return clientInstance;
}

export async function ensureSession() {
  if (sessionInitialized) return;
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    await supabase.auth.signInAnonymously();
  }
  sessionInitialized = true;
}
