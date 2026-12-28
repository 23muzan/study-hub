import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

export interface ApiUser {
  id: string;
  email: string | null;
}

/**
 * Obtiene el usuario autenticado de Supabase a partir de las cookies de la
 * petición. Se usa en los Route Handlers /api/* (Edge Runtime) para exigir
 * sesión iniciada y proteger la cuota gratuita de Gemini.
 */
export async function getApiUser(): Promise<ApiUser | null> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) return null;

  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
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
            // La respuesta ya se está enviando; el middleware refrescará las cookies.
          }
        },
      },
    });

    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;
    return { id: data.user.id, email: data.user.email ?? null };
  } catch {
    return null;
  }
}
