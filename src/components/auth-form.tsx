"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowRight, LogIn, Send, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLang } from "@/components/i18n-provider";
import { t, type Lang } from "@/lib/i18n";

type AuthMode = "login" | "register";

interface AuthFormProps {
  initialMode?: AuthMode;
}

function translateAuthError(lang: Lang, message: string): string {
  const m = (message || "").toLowerCase();
  if (m.includes("invalid login credentials")) return t(lang, "authNoCuenta");
  if (m.includes("already registered") || m.includes("already been registered") || m.includes("user already exists")) {
    return t(lang, "authSupabaseNoConfig").split(".")[0] + ".";
  }
  if (m.includes("password") && (m.includes("at least") || m.includes("6 characters"))) {
    return t(lang, "authContrasena");
  }
  if (m.includes("rate limit") || m.includes("too many")) {
    return "Demasiados intentos seguidos. Espera un momento e inténtalo de nuevo.";
  }
  if (m.includes("unable to validate email") || m.includes("invalid email")) {
    return "Introduce un correo electrónico válido.";
  }
  if (m.includes("email not confirmed")) {
    return "Tu correo aún no está confirmado. Contacta con soporte.";
  }
  if (m.includes("provider is not enabled") || m.includes("unsupported provider")) {
    return "El acceso con Google no está disponible ahora mismo. Usa correo y contraseña.";
  }
  return message || "Ha ocurrido un error. Inténtalo de nuevo.";
}

export function AuthForm({ initialMode = "login" }: AuthFormProps) {
  const router = useRouter();
  const { lang } = useLang();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [supabase, setSupabase] = useState<ReturnType<typeof createBrowserClient> | null>(null);

  useEffect(() => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (supabaseUrl && supabaseAnonKey) {
      setSupabase(createBrowserClient(supabaseUrl, supabaseAnonKey));
    }
  }, []);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }: { data: { session: unknown } }) => {
      if (data.session) {
        router.replace("/dashboard");
      }
    });
  }, [supabase, router]);

  const switchMode = useCallback((next: AuthMode) => {
    setMode(next);
    setError("");
    setInfo("");
  }, []);

  const goAfterAuth = useCallback(() => {
    const params = new URLSearchParams(window.location.search);
    const redirectTo = params.get("redirectTo");
    const target =
      redirectTo && redirectTo.startsWith("/") && !redirectTo.startsWith("//")
        ? redirectTo
        : "/dashboard";
    router.replace(target);
    router.refresh();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);

    if (!supabase) {
      setError(t(lang, "authSupabaseNoConfig"));
      setLoading(false);
      return;
    }

    try {
      if (mode === "login") {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
        goAfterAuth();
        return;
      }

      const { data, error: err } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName.trim() || null },
        },
      });
      if (err) throw err;

      if (data.session) {
        goAfterAuth();
        return;
      }

      switchMode("login");
      setInfo("Cuenta creada. Ya puedes iniciar sesión.");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Error inesperado.";
      setError(translateAuthError(lang, message));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setLoading(true);
    if (!supabase) {
      setError(t(lang, "authSupabaseNoConfig"));
      setLoading(false);
      return;
    }
    try {
      const { error: err } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (err) throw err;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Error al iniciar sesión con Google.";
      setError(message);
      setLoading(false);
    }
  };

  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
  const notConfigured = !configured;
  const isLogin = mode === "login";

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center space-y-4">
          <div>
            <CardTitle as="h2" className="text-2xl flex items-center justify-center gap-2 font-heading">
              {isLogin ? <LogIn className="h-6 w-6" /> : <UserPlus className="h-6 w-6" />}
              {isLogin ? t(lang, "authIniciarSesion") : t(lang, "authCrearCuenta")}
            </CardTitle>
            <CardDescription className="mt-2 font-body">
              {isLogin
                ? t(lang, "authAcceder")
                : t(lang, "authRegisCrearDesc")}
            </CardDescription>
          </div>

          <div
            role="tablist"
            aria-label="Alternar entre iniciar sesión y crear cuenta"
            className="grid grid-cols-2 gap-1 rounded-xl bg-secondary/60 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={isLogin}
              onClick={() => switchMode("login")}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium font-body transition-all",
                isLogin
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/40",
              )}
            >
              {t(lang, "authIniciarSesion")}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isLogin}
              onClick={() => switchMode("register")}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium font-body transition-all",
                !isLogin
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/40",
              )}
            >
              {t(lang, "authCrearCuenta")}
            </button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {notConfigured && (
            <div className="rounded-lg p-3 bg-warning/10 border border-warning/20 text-sm text-warning font-body">
              {t(lang, "authSupabaseNoConfig")}
            </div>
          )}
          {error && !notConfigured && (
            <div className="rounded-lg p-3 bg-destructive/10 border border-destructive/20 text-sm text-destructive font-body">
              {error}
            </div>
          )}
          {info && !notConfigured && (
            <div className="rounded-lg p-3 bg-primary/10 border border-primary/20 text-sm text-foreground font-body">
              {info}
            </div>
          )}

          {!notConfigured && (
            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div className="space-y-2">
                  <Label htmlFor="fullName" className="font-body">{t(lang, "authNombre")}</Label>
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="Juan Pérez"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    disabled={loading}
                    autoComplete="name"
                    className="font-body"
                  />
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="email" className="font-body">{t(lang, "authCorreo")}</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  placeholder="nombre@correo.es"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  autoComplete="email"
                  className="font-body"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="font-body">{t(lang, "authContrasena")}</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  className="font-body"
                />
              </div>
              <Button type="submit" className="w-full font-body" disabled={loading}>
                {loading ? (
                  <>
                    <ArrowRight className="h-4 w-4 animate-spin mr-2" />
                    {isLogin ? t(lang, "authBtnEntrando") : t(lang, "authBtnCreando")}
                  </>
                ) : isLogin ? (
                  t(lang, "authBtnIngresar")
                ) : (
                  t(lang, "authBtnCrear")
                )}
              </Button>
            </form>
          )}

          {!notConfigured && (
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground font-body">{t(lang, "authOContinuar")}</span>
              </div>
            </div>
          )}

          {!notConfigured && (
            <Button variant="outline" className="w-full font-body" onClick={handleGoogle} disabled={loading}>
              <Send className="mr-2 h-4 w-4" /> {t(lang, "authConGoogle")}
            </Button>
          )}
        </CardContent>

        <CardFooter className="flex flex-col gap-2 text-center">
          <p className="text-sm text-muted-foreground font-body">
            {isLogin ? t(lang, "authNoCuenta") : t(lang, "authYaCuenta")}{" "}
            <button
              type="button"
              onClick={() => switchMode(isLogin ? "register" : "login")}
              className="text-primary hover:underline font-medium font-body"
            >
              {isLogin ? t(lang, "authRegístrate") : t(lang, "authIniciaSesion")}
            </button>
          </p>
          <p className="text-xs text-muted-foreground font-body">
            Acceso con email/contraseña o Google mediante Supabase Auth.
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
