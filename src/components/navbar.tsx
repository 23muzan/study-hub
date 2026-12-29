"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { BookOpen, GraduationCap, ShieldCheck, LogOut, Mail, Menu, X, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { createSupabaseBrowser } from "@/lib/supabase-browser";
import { useLang } from "@/components/i18n-provider";
import { t, type Translations } from "@/lib/i18n";

const navItems = [
  { href: "/", labelKey: "navInicio", icon: GraduationCap },
  { href: "/dashboard", labelKey: "navPanel", icon: BookOpen },
  { href: "/review-failures", labelKey: "navRepaso", icon: ShieldCheck },
];

const LANG_LABELS: Record<string, string> = { es: "ES", en: "EN", fr: "FR" };

export function Navbar() {
  const [user, setUser] = useState<{ id: string; email: string | null } | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { lang, setLang } = useLang();

  useEffect(() => {
    const supabase = createSupabaseBrowser();
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        setUser({ id: data.session.user.id, email: data.session.user.email ?? null });
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        setUser({ id: session.user.id, email: session.user.email ?? null });
      } else if (event === "SIGNED_OUT") {
        setUser(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    const supabase = createSupabaseBrowser();
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setMobileMenuOpen(false);
    window.location.href = "/";
  };

  const avatarLetter = user?.email ? user.email.charAt(0).toUpperCase() : "?";

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-bold tracking-tight"
        >
          <GraduationCap className="h-7 w-7 text-primary" />
          <span className="text-xl font-bold font-heading">StudyHub</span>
        </Link>

        <div className="hidden md:flex items-center gap-6 text-sm font-medium font-body">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-md transition-colors",
                  "hover:bg-secondary hover:text-primary",
                )}
              >
                <Icon className="h-4 w-4" />
                {t(lang, item.labelKey as keyof Translations)}
              </Link>
            );
          })}
          <button
            onClick={() => {
              const next: "es" | "en" | "fr" =
                lang === "es" ? "en" : lang === "en" ? "fr" : "es";
              setLang(next);
            }}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-md transition-colors",
              "hover:bg-secondary hover:text-primary",
            )}
            aria-label={`Cambiar idioma ${lang}`}
          >
            <Globe className="h-4 w-4" />
            <span>{LANG_LABELS[lang]}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="md:hidden p-2 rounded-md text-foreground hover:bg-secondary transition-colors"
            aria-label="Abrir menú"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          {user ? (
            <div className="relative flex items-center gap-2">
              <div className="flex-shrink-0">
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-input bg-background hover:bg-secondary text-xs font-medium font-body transition-colors"
                >
                  <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-xs font-bold text-primary-foreground shadow-sm">
                    {avatarLetter}
                  </div>
                  <span className="hidden sm:inline">{user.email}</span>
                  <LogOut className="h-3 w-3" />
                </button>
              </div>
              <ThemeToggle />
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link href="/login" className="hidden sm:flex">
                <Button variant="outline" size="sm">
                  <Mail className="h-4 w-4 mr-1" />
                  {t(lang, "navIniciarSesion")}
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Menú móvil */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-background p-4">
          <div className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium font-body transition-colors",
                    "hover:bg-secondary hover:text-primary",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {t(lang, item.labelKey as keyof Translations)}
                </Link>
              );
            })}
            <button
              onClick={() => {
                const next: "es" | "en" | "fr" =
                  lang === "es" ? "en" : lang === "en" ? "fr" : "es";
                setLang(next);
                setMobileMenuOpen(false);
              }}
              className={cn(
                "flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium font-body transition-colors",
                "hover:bg-secondary hover:text-primary",
              )}
              aria-label={`Cambiar idioma ${lang}`}
            >
              <Globe className="h-4 w-4" />
              <span>{LANG_LABELS[lang]}</span>
            </button>
            {user ? (
              <div className="pt-4 border-t border-border/50">
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full px-3 py-2.5 rounded-xl text-sm font-medium font-body text-left transition-colors hover:bg-secondary"
                >
                  <LogOut className="h-4 w-4" /> {t(lang, "navCerrarSesion")}
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium font-body transition-colors hover:bg-secondary"
              >
                <Mail className="h-4 w-4" /> {t(lang, "navIniciarSesion")}
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
