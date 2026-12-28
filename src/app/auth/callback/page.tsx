"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";

export default function AuthCallback() {
  const router = useRouter();

  useEffect(() => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseAnonKey) {
      router.push("/login");
      return;
    }
    const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);

    const code = window.location.search.split("code=")[1]?.split("&")[0] || "";
    if (code) {
      supabase.auth.exchangeCodeForSession(code).then(() => {
        router.push("/dashboard");
        router.refresh();
      });
    } else {
      router.push("/login");
    }
  }, [router]);

  return null;
}
