"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, RotateCcw, Trash2, CheckCircle2, Play, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createSupabaseBrowser } from "@/lib/supabase-browser";
import { ExamMode } from "@/components/exam-mode";

interface FailedQuestion {
  id: string;
  subject: string;
  question: string;
  options: string[];
  correct_answer: number;
  user_answer: number | null;
  explanation: string | null;
  reviewed: boolean;
  created_at: string;
}

interface MiniQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export default function ReviewFailuresPage() {
  const router = useRouter();
  const [failedQuestions, setFailedQuestions] = useState<FailedQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [miniQuestions, setMiniQuestions] = useState<MiniQuestion[]>([]);
  const [miniActive, setMiniActive] = useState(false);

  const supabase = createSupabaseBrowser();

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      setError("Supabase no está configurado.");
      return;
    }

    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session?.user) {
        setLoading(false);
        router.replace("/login?redirectTo=/review-failures");
        return;
      }

      const userId = data.session.user.id;

      const { data: rows, error: err } = await supabase
        .from("failed_questions")
        .select("*")
        .eq("user_id", userId)
        .eq("reviewed", false)
        .order("created_at", { ascending: false });

      if (err) {
        setError("No se pudieron cargar las preguntas falladas.");
        setLoading(false);
        return;
      }

      setFailedQuestions((rows || []) as FailedQuestion[]);
      setLoading(false);
    });
  }, [supabase, router]);

  // Al quitar una pregunta de la lista, recoloca el índice y limpia la respuesta mostrada.
  const removeFromList = (id: string) => {
    const next = failedQuestions.filter((item) => item.id !== id);
    setFailedQuestions(next);
    setCurrentIndex((idx) => Math.min(idx, Math.max(next.length - 1, 0)));
    setSelected(null);
    setShowAnswer(false);
  };

  const markMastered = async (id: string) => {
    if (!supabase) return;
    const { error: err } = await supabase
      .from("failed_questions")
      .update({ reviewed: true })
      .eq("id", id);
    if (err) {
      setError("No se pudo marcar como dominada.");
      return;
    }
    removeFromList(id);
  };

  const deleteFailure = async (id: string) => {
    if (!window.confirm("¿Eliminar esta pregunta fallada?")) return;
    if (!supabase) return;
    const { error: err } = await supabase.from("failed_questions").delete().eq("id", id);
    if (err) {
      setError("No se pudo eliminar.");
      return;
    }
    removeFromList(id);
  };

  const startMiniTest = useCallback(() => {
    if (!failedQuestions.length) return;
    const qs: MiniQuestion[] = failedQuestions
      .filter((q) => Array.isArray(q.options) && q.options.length > 0)
      .map((q) => ({
        id: q.id,
        question: q.question,
        options: q.options,
        correctAnswer: q.correct_answer,
        explanation: q.explanation ?? "",
      }));
    if (!qs.length) {
      setError("Las preguntas falladas no tienen opciones válidas para el mini-test.");
      return;
    }
    setError("");
    setMiniQuestions(qs);
    setMiniActive(true);
  }, [failedQuestions]);

  const exitMiniTest = useCallback(() => {
    setMiniActive(false);
  }, []);

  const q = failedQuestions[currentIndex];
  const isCorrect = selected === q?.correct_answer;

  const nextQuestion = () => {
    setSelected(null);
    setShowAnswer(false);
    setCurrentIndex((prev) => (prev + 1) % Math.max(1, failedQuestions.length));
  };

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4">
        <div className="text-muted-foreground">Cargando tus repasos…</div>
      </div>
    );
  }

  if (error && !failedQuestions.length) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4">
        <div className="rounded-lg p-3 bg-destructive/10 border border-destructive/20 text-sm text-destructive">
          {error}
        </div>
      </div>
    );
  }

  // Modo mini-test con todas las preguntas falladas seguidas (formato examen)
  if (miniActive && miniQuestions.length > 0) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight font-heading">Mini-test de fallos</h1>
            <p className="text-muted-foreground font-body">
              Practica seguidas las {miniQuestions.length} preguntas que fallaste, en formato examen.
            </p>
          </div>
          <Button variant="outline" onClick={exitMiniTest} className="font-body">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver al repaso
          </Button>
        </div>

        <ExamMode
          questions={miniQuestions}
          subject="Mini-test de fallos"
          autoStart
          onFinish={() => {}}
        />
      </div>
    );
  }

  if (!failedQuestions.length) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight font-heading">Repaso de fallos</h1>
            <p className="text-muted-foreground font-body">No tienes preguntas pendientes de repaso. ¡Bien hecho!</p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium font-body text-primary-foreground shadow-sm transition-all hover:bg-primary/90"
          >
            Generar un nuevo test
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Repaso de fallos</h1>
          <p className="text-muted-foreground">
            Repasa solo las preguntas que fallaste para afianzar el conocimiento.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={startMiniTest} className="variant-glow font-body">
            <Play className="mr-2 h-4 w-4" /> Hacer mini-test con mis fallos
          </Button>
          <Button variant="outline" onClick={nextQuestion} className="font-body">
            <RotateCcw className="mr-2 h-4 w-4" /> Otro repaso
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg p-3 bg-destructive/10 border border-destructive/20 text-sm text-destructive font-body">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {failedQuestions.map((item, idx) => (
          <Card
            key={item.id}
            onClick={() => {
              setCurrentIndex(idx);
              setSelected(null);
              setShowAnswer(false);
            }}
            aria-current={idx === currentIndex ? "true" : undefined}
            className={`rounded-xl border border-card p-4 shadow-sm transition-all cursor-pointer ${
              idx === currentIndex ? "border-primary bg-primary/5" : "border-border hover:shadow-md"
            }`}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-base font-heading">{item.subject}</CardTitle>
                  <Badge variant="outline" className="text-xs font-body">
                    {item.reviewed ? "Dominada" : "Fallada"}
                  </Badge>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      void markMastered(item.id);
                    }}
                    disabled={item.reviewed}
                    title="Marcar como dominada"
                    aria-label="Marcar como dominada"
                  >
                    <CheckCircle2 className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      void deleteFailure(item.id);
                    }}
                    title="Eliminar"
                    aria-label="Eliminar pregunta fallada"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              <CardDescription className="mt-2 text-sm font-body">{item.question}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>

      <Card className="rounded-xl border border-card bg-card p-6 shadow-sm">
        <CardHeader>
          <CardTitle className="font-heading">Pregunta actual</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground font-body">{q.question}</p>
          <div className="space-y-2">
            {q.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => {
                  setSelected(i);
                  setShowAnswer(true);
                }}
                disabled={showAnswer}
                className={`w-full text-left p-3 rounded-md border text-sm font-body transition-colors ${
                  showAnswer
                    ? i === q.correct_answer
                      ? "bg-green-50 border-green-200 text-green-900"
                      : i === selected
                        ? "bg-red-50 border-red-200 text-red-900"
                        : "bg-secondary text-secondary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-muted"
                }`}
              >
                {String.fromCharCode(65 + i)}. {opt}
              </button>
            ))}
          </div>
          {showAnswer && q.explanation && (
            <div className="p-3 rounded-md bg-blue-50 border border-blue-100">
              <p className="text-sm text-blue-900 font-body">{q.explanation}</p>
            </div>
          )}
          {showAnswer && !isCorrect && (
            <Button
              onClick={() => markMastered(q.id)}
              className="mt-3 w-auto font-body"
            >
              <Check className="mr-2 h-4 w-4" /> Ya dominada, no repetir
            </Button>
          )}
        </CardContent>
        <CardFooter className="pt-4">
          <Button onClick={nextQuestion} className="w-full font-body">
            Siguiente pregunta fallada
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
