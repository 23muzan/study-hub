"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";

export default function AuthCallback() {
  const router = useRouter();
  const [status, setStatus] = useState("Procesando tu acceso…");

  useEffect(() => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseAnonKey) {
      router.replace("/login");
      return;
    }

    const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const oauthError = params.get("error_description") || params.get("error");

    if (oauthError || !code) {
      setStatus("No se pudo completar el acceso con Google. Redirigiendo…");
      router.replace("/login");
      return;
    }

    let cancelled = false;
    supabase.auth
      .exchangeCodeForSession(code)
      .then(({ error }) => {
        if (cancelled) return;
        if (error) {
          setStatus("No se pudo completar el acceso. Redirigiendo…");
          router.replace("/login");
          return;
        }
        router.replace("/dashboard");
        router.refresh();
      })
      .catch(() => {
        if (cancelled) return;
        setStatus("No se pudo completar el acceso. Redirigiendo…");
        router.replace("/login");
      });

    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4">
      <p className="text-sm text-muted-foreground">{status}</p>
    </div>
  );
}
