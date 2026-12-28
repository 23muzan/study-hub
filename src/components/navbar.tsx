"use client";

import Link from "next/link";
import { useTheme } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { BookOpen, GraduationCap, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Inicio", icon: GraduationCap },
  { href: "/dashboard", label: "Panel", icon: BookOpen },
  { href: "/review-failures", label: "Repaso de fallos", icon: ShieldCheck },
];

export function Navbar() {
  const { theme } = useTheme();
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
          <ThemeToggle />
          <Link href="/login" className="hidden sm:flex">
            <Button variant="outline" size="sm">Iniciar sesión</Button>
          </Link>
        </div>
      </div>
    </nav>
  );
}
