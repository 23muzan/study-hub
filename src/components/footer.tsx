"use client";

import Link from "next/link";
import { Coffee } from "lucide-react";
import { cn } from "@/lib/utils";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border bg-background/50 py-8">
      <div className="max-w-6xl mx-auto px-4 flex flex-col items-center justify-between gap-4 md:flex-row">
        <p className="text-sm text-muted-foreground font-body">
          StudyHub · Estudio inteligente para el sistema educativo español
        </p>
        <a
          href={process.env.NEXT_PUBLIC_KOFI_URL ?? "#"}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "inline-flex items-center gap-2 px-4 py-2 rounded-full border border-input bg-background hover:bg-secondary text-xs font-medium font-body transition-colors",
          )}
        >
          <Coffee className="h-4 w-4" />
          ¿Te ayuda a aprobar? Invítame a un café ☕
        </a>
      </div>
    </footer>
  );
}
