"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useTheme } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { BookOpen, GraduationCap, ShieldCheck, LogOut, User, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { createSupabaseBrowser } from "@/lib/supabase-browser";

const navItems = [
  { href: "/", label: "Inicio", icon: GraduationCap },
  { href: "/dashboard", label: "Panel", icon: BookOpen },
  { href: "/review-failures", label: "Repaso de fallos", icon: ShieldCheck },
];

export function Navbar() {
  const { theme } = useTheme();
  const [user, setUser] = useState<{ id: string; email: string | null } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createSupabaseBrowser();
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        setUser({ id: data.session.user.id, email: data.session.user.email ?? null });
      }
      setLoading(false);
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
          <span className="text-xl font-bold">StudyHub</span>
        </Link>

        <div className="hidden md:flex items-center gap-6 text-sm font-medium">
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
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="relative flex items-center gap-2">
              <div className="flex-shrink-0">
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-input bg-background hover:bg-secondary text-xs font-medium transition-colors"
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
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <Link href="/login" className="hidden sm:flex">
                <Button variant="outline" size="sm">
                  <Mail className="h-4 w-4 mr-1" />
                  Iniciar sesión
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
