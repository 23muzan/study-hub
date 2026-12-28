"use client";

import { useState, useCallback, useMemo } from "react";
import { GraduationCap, FileText, Clock, Film, Sparkles, LayoutGrid, Menu, X, ShieldCheck, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { MultimodalUpload } from "@/components/multimodal-upload";
import { ExamMode } from "@/components/exam-mode";
import { Flashcards3D } from "@/components/flashcards3d";
import { ExecutiveSummary } from "@/components/executive-summary";
import { PDFExport } from "@/components/pdf-export";
import Link from "next/link";
import { cn } from "@/lib/utils";

type Tab = "generar" | "examen" | "resumen" | "flashcards";

interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<Tab>("generar");
  const [subject, setSubject] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [summary, setSummary] = useState("");
  const [examResult, setExamResult] = useState<{
    score: number;
    total: number;
    percentage: number;
    grade: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const flashcards = useMemo(() => {
    return questions.map((q) => ({
      id: q.id,
      front: q.question,
      back: q.explanation,
      subject,
    }));
  }, [questions, subject]);

  const generateTest = useCallback(async (params: {
    notes: string;
    subject: string;
    file?: { name: string; mime: string; data: string } | null;
  }) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/generate-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          notes: params.notes,
          subject: params.subject,
          file: params.file,
        }),
      });
      if (!res.ok) throw new Error("Error al generar el test");
      const data = await res.json();
      const qs: Question[] = (data.questions || []).map((q: any, i: number) => ({
        id: String(i),
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
      }));
      setQuestions(qs);
      setSubject(params.subject);
      setSummary("");
      setExamResult(null);
      setActiveTab("examen");
    } catch (err) {
      setError("No se pudo generar el test. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  }, []);

  const generateSummary = useCallback(async (params: { subject: string; notes?: string }): Promise<string> => {
    setLoading(true);
    try {
      const res = await fetch("/api/summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      if (!res.ok) throw new Error("Error al generar el resumen");
      const data = await res.json();
      const text = data.summary || "";
      setSummary(text);
      return text;
    } catch (err) {
      setError("No se pudo generar el resumen.");
      return "";
    } finally {
      setLoading(false);
    }
  }, []);

  const handleExamFinish = (result: {
    score: number;
    total: number;
    percentage: number;
    grade: number;
  }) => {
    setExamResult(result);
  };

  const tabs: Array<{ key: Tab; label: string; icon: React.ElementType }> = [
    { key: "generar", label: "Generar", icon: FileText },
    { key: "examen", label: "Examen", icon: Film },
    { key: "resumen", label: "Resumen", icon: LayoutGrid },
    { key: "flashcards", label: "Flashcards", icon: ShieldCheck },
  ];

  const hasQuestions = questions.length > 0;

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="rounded-2xl border-glow p-6 md:p-10 shadow-sm relative overflow-hidden">
        <div className="absolute -inset-px blur-2xl bg-gradient-to-tr from-primary/20 to-transparent opacity-50 dark:from-primary/30"></div>
        <div className="relative z-10 max-w-3xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">
                StudyHub <span className="text-primary">Pro</span>
              </h1>
              <p className="text-muted-foreground mt-2 text-lg">
                Genera tests, flashcards y resúmenes con IA. Gratis, móvil primero y 100 % Edge Runtime.
              </p>
            </div>
            <div className="flex gap-2">
              <Link href="/dashboard" className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-input bg-background text-sm font-medium hover:bg-muted transition-colors">
                <GraduationCap className="h-4 w-4" /> Panel
              </Link>
              <Link href="/review-failures" className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-input bg-background text-sm font-medium hover:bg-muted transition-colors">
                <ShieldCheck className="h-4 w-4" /> Repaso
              </Link>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 rounded-lg border border-border/50 bg-secondary/40 p-1">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all",
                  activeTab === tab.key
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/30",
                )}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-lg p-3 bg-destructive/10 border border-destructive/20 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Tab: Generar */}
      {activeTab === "generar" && (
        <MultimodalUpload
          onGenerate={generateTest}
        />
      )}

      {/* Tab: Examen */}
      {activeTab === "examen" && hasQuestions && (
        <ExamMode
          questions={questions}
          subject={subject}
          onFinish={handleExamFinish}
        />
      )}

      {/* Tab: Resumen */}
      {activeTab === "resumen" && hasQuestions && (
        <ExecutiveSummary
          subject={subject}
          notes={questions.map((q) => `${q.question}\n${q.explanation}`).join("\n\n")}
          questions={questions}
          onGenerateSummary={generateSummary}
        />
      )}

      {/* Tab: Flashcards */}
      {activeTab === "flashcards" && hasQuestions && (
        <Flashcards3D
          cards={flashcards}
          subject={subject}
        />
      )}

      {/* Estados vacíos para pestañas que requieren preguntas generadas */}
      {activeTab !== "generar" && !hasQuestions && (
        <Card className="rounded-2xl border-glow p-12 text-center shadow-sm">
          <CardContent className="space-y-4">
            <Sparkles className="h-10 w-10 text-primary mx-auto opacity-20" />
            <CardTitle className="text-xl font-bold">Genera tu primer test</CardTitle>
            <CardDescription className="text-muted-foreground">
              Ve a la pestaña <strong>Generar</strong>, sube tus apuntes o pega el texto, y desbloquea el examen, el resumen y las flashcards.
            </CardDescription>
          </CardContent>
          <CardFooter>
            <Button onClick={() => setActiveTab("generar")} className="w-full">
              Ir a Generar
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* Resultados de examen y exportación */}
      {examResult && questions.length > 0 && (
        <div className="grid gap-6 md:grid-cols-12">
          <div className="md:col-span-4 lg:col-span-3">
            <PDFExport
              title={`Examen: ${subject}`}
              subject={subject}
              questions={questions}
              results={examResult}
            />
          </div>
          <div className="md:col-span-8 lg:col-span-9">
            <Card className="rounded-2xl border-glow p-6 md:p-8 shadow-sm">
              <CardHeader>
                <CardTitle className="text-xl font-bold">Resultado del examen</CardTitle>
                <CardDescription>
                  Tu puntuación final y detalle de respuestas.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid gap-4 md:grid-cols-4">
                  {[
                    { label: "Nota", value: examResult.grade.toFixed(1) + "/10", color: "text-primary" },
                    { label: "Aciertos", value: `${Math.round(examResult.score)}`, color: "text-green-600" },
                    { label: "Total", value: examResult.total, color: "text-muted-foreground" },
                    { label: "Porcentaje", value: examResult.percentage + "%", color: "text-amber-600" },
                  ].map((stat, i) => (
                    <div key={i} className="rounded-xl p-4 bg-secondary/50 border border-border/50 text-center">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{stat.label}</p>
                      <p className="text-2xl font-bold {stat.color}">{stat.value}</p>
                    </div>
                  ))}
                </div>
                <Progress value={examResult.percentage} className="h-2" />
                <div className="text-xs text-muted-foreground text-right mt-1">
                  {examResult.percentage}% de dominio del tema
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {!examResult && questions.length > 0 && activeTab !== "generar" && activeTab !== "examen" && (
        <div className="border-t border-border/50 pt-8">
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-4">
            Ve a la pestaña Examen para realizar el test y ver tu resultado.
          </p>
        </div>
      )}
    </div>
  );
}
