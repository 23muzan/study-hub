import { createBrowserClient } from "@supabase/ssr";

/**
 * Crea un cliente de Supabase para el navegador (client component).
 * Nunca lanza error si faltan las variables de entorno: devuelve null
 * para que la UI pueda mostrar un aviso amable en su lugar.
 */
export function createSupabaseBrowser() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }

  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}

export type SupabaseBrowser = ReturnType<typeof createSupabaseBrowser>;
