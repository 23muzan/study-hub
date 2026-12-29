"use client";

import { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Check, RefreshCw, Flame, Target, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { t, type Lang } from "@/lib/i18n";

interface FlashCard {
  id: string;
  front: string;
  back: string;
  subject?: string;
}

interface Flashcards3DProps {
  lang: Lang;
  cards: FlashCard[];
  subject: string;
  onToast?: (title: string, description: string, variant?: "default" | "destructive" | "success" | "info") => void;
}

export function Flashcards3D({ lang, cards, subject, onToast }: Flashcards3DProps) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [mastered, setMastered] = useState<Set<string>>(new Set());
  const [dragStart, setDragStart] = useState<{ x: number } | null>(null);
  const [rotateY, setRotateY] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const safeIndex = cards.length ? Math.min(index, cards.length - 1) : 0;
  const card = cards[safeIndex];
  const masteryPercent = cards.length ? Math.round((mastered.size / cards.length) * 100) : 0;

  function computeStreak() {
    let s = 0;
    for (let i = safeIndex; i >= 0; i--) {
      if (mastered.has(cards[i]?.id)) s++;
      else break;
    }
    return s;
  }
  const streak = computeStreak();

  const flip = () => setFlipped((f) => !f);
  const next = () => {
    if (!cards.length) return;
    setFlipped(false);
    setIndex((i) => Math.min(i + 1, cards.length - 1));
    setRotateY(0);
  };
  const prev = () => {
    if (!cards.length) return;
    setFlipped(false);
    setIndex((i) => Math.max(i - 1, 0));
    setRotateY(0);
  };

  const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    const clientX = "touches" in e ? e.touches[0]?.clientX : e.clientX;
    if (typeof clientX !== "number") return;
    setDragStart({ x: clientX });
  };
  const handleDragMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!dragStart) return;
    const clientX = "touches" in e ? e.touches[0]?.clientX : e.clientX;
    if (typeof clientX !== "number") return;
    setRotateY((clientX - dragStart.x) / 4);
  };
  const handleDragEnd = (e: React.MouseEvent | React.TouchEvent) => {
    if (!dragStart) return;
    const clientX =
      "changedTouches" in e ? e.changedTouches[0]?.clientX : e.clientX;
    if (typeof clientX === "number") {
      const diff = clientX - dragStart.x;
      if (Math.abs(diff) > 60) {
        if (diff > 0) prev();
        else next();
      }
    }
    setRotateY(0);
    setDragStart(null);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable)
      ) {
        return;
      }

      if (e.code === "Space" || e.key === " ") {
        if (target && target.closest("button, a")) return;
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setFlipped(false);
        setIndex((i) => Math.min(i + 1, Math.max(cards.length - 1, 0)));
        setRotateY(0);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setFlipped(false);
        setIndex((i) => Math.max(i - 1, 0));
        setRotateY(0);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cards.length]);

  if (!cards.length || !card) {
    return (
      <Card className="rounded-3xl border-glow p-12 text-center shadow-2xl">
        <CardContent className="space-y-6">
          <div className="flex items-center justify-center">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-4">
              <ShieldCheck className="h-8 w-8" />
            </div>
          </div>
          <CardTitle className="text-xl font-bold font-heading">{t(lang, "flashcardsTitulo")}</CardTitle>
          <CardDescription className="font-body">{t(lang, "flashcardsDesc")}</CardDescription>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-2">
          <Flame className="h-5 w-5 text-amber-500" />
          <span className="font-bold text-lg text-foreground font-body">{t(lang, "flashcardsRacha") || "Racha:"} {streak}</span>
        </div>
        <div className="flex items-center gap-2">
          <Target className="h-5 w-5 text-muted-foreground" />
          <span className="text-sm font-medium text-muted-foreground font-body">{masteryPercent}% {t(lang, "flashcardsDominio") || "dominio"}</span>
        </div>
      </div>
      <Progress value={masteryPercent} className="h-2.5" />

      <div
        ref={containerRef}
        onMouseDown={handleDragStart}
        onMouseMove={handleDragMove}
        onMouseUp={handleDragEnd}
        onMouseLeave={handleDragEnd}
        onTouchStart={handleDragStart}
        onTouchMove={handleDragMove}
        onTouchEnd={handleDragEnd}
        style={{ touchAction: "pan-y" }}
        className="relative w-full max-w-md mx-auto aspect-[3/4] perspective-1000 select-none"
      >
        <div
          className="relative w-full h-full transition-transform duration-500 ease-out transform-style-3d"
          style={{ transform: `rotateY(${rotateY}deg)` }}
        >
          <div
            className={`absolute w-full h-full preserve-3d transition-transform duration-500 ease-out ${
              flipped ? "rotate-y-180" : ""
            }`}
          >
            {/* Front */}
            <div
              onClick={flip}
              role="button"
              tabIndex={0}
              aria-label={t(lang, "flashcardsVoltear")}
              onKeyDown={(e) => {
                if (e.key === "Enter") flip();
              }}
              className={cn(
                "absolute w-full h-full rounded-3xl border border-card bg-card shadow-2xl p-6 backface-hidden flex flex-col cursor-pointer",
                flipped ? "opacity-0 pointer-events-none" : "opacity-100"
              )}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="text-xs font-bold font-body">{t(lang, "flashcardsDelante") || "Delante"}</Badge>
                  <Badge variant="secondary" className="text-xs font-bold font-body">{safeIndex + 1}/{cards.length}</Badge>
                </div>
                <CardTitle className="text-lg font-bold font-heading leading-tight">{card.front}</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 text-muted-foreground text-sm leading-relaxed font-body">
                {t(lang, "flashcardsTocar") || "Toca, haz clic o pulsa Espacio para voltear y ver la respuesta."}
                <kbd className="rounded border border-border bg-secondary px-1.5 py-0.5 text-[10px] font-mono">Espacio</kbd>
              </CardContent>
              <CardFooter className="pt-3">
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs text-muted-foreground font-body">{t(lang, "flashcardsDesliza") || "Desliza o usa ← → para navegar"}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t(lang, "flashcardsVoltear")}
                    onClick={(e) => {
                      e.stopPropagation();
                      flip();
                    }}
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
              </CardFooter>
            </div>
            {/* Back */}
            <div
              className={cn(
                "absolute w-full h-full rounded-3xl border border-card bg-card shadow-2xl p-6 backface-hidden flex flex-col transform rotate-y-180",
                flipped ? "opacity-100" : "opacity-0 pointer-events-none"
              )}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <Badge variant="success" className="text-xs font-bold font-body">{t(lang, "flashcardsRespuesta") || "Respuesta"}</Badge>
                  <Badge variant="secondary" className="text-xs font-bold font-body">{safeIndex + 1}/{cards.length}</Badge>
                </div>
                <CardTitle className="text-lg font-bold font-heading leading-tight text-green-700 dark:text-green-400">{card.back}</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 space-y-3">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      setMastered((prev) => {
                        const nextSet = new Set(prev);
                        nextSet.add(card.id);
                        return nextSet;
                      });
                      onToast?.(t(lang, "flashcardsDominada"), card.front, "success");
                    }}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-green-50 border border-green-200 text-green-700 text-xs font-bold font-body hover:bg-green-100 transition-colors dark:bg-green-900/20 dark:border-green-800/50 dark:text-green-400"
                  >
                    <Check className="h-3 w-3" /> {t(lang, "flashcardsDominada")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMastered((prev) => {
                        const nextSet = new Set(prev);
                        nextSet.delete(card.id);
                        return nextSet;
                      });
                      onToast?.(t(lang, "flashcardsRepasar"), card.front, "info");
                    }}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold font-body hover:bg-amber-100 transition-colors dark:bg-amber-900/20 dark:border-amber-800/50 dark:text-amber-400"
                  >
                    {t(lang, "flashcardsRepasar")}
                  </button>
                </div>
                {card.subject && (
                  <p className="text-xs text-muted-foreground border-t pt-3 font-body">{card.subject || subject}</p>
                )}
              </CardContent>
              <CardFooter className="pt-3">
                <Button variant="ghost" size="icon" aria-label={t(lang, "flashcardsVoltear")} onClick={flip}>
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </CardFooter>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between px-2">
        <Button
          variant="outline"
          onClick={prev}
          disabled={safeIndex === 0}
          className="w-10 h-10 font-body"
          aria-label={t(lang, "flashcardsAnterior") || "Tarjeta anterior"}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="flex -space-x-2">
          {cards.map((_, i) => (
            <div
              key={i}
              className={cn(
                "w-2 h-2 rounded-full transition-all",
                i === safeIndex
                  ? "bg-primary w-6 ring-2 ring-offset-1 ring-ring"
                  : mastered.has(cards[i].id)
                    ? "bg-green-500"
                    : "bg-border",
              )}
            />
          ))}
        </div>
        <Button
          variant="outline"
          onClick={next}
          disabled={safeIndex === cards.length - 1}
          className="w-10 h-10 font-body"
          aria-label={t(lang, "flashcardsSiguiente") || "Tarjeta siguiente"}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
