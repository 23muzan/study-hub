"use client";

import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import {
  GraduationCap,
  FileText,
  Film,
  Sparkles,
  LayoutGrid,
  ShieldCheck,
  RefreshCw,
  FileType,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Toast } from "@/components/ui/toast";
import { MultimodalUpload } from "@/components/multimodal-upload";
import { ExamMode } from "@/components/exam-mode";
import { ExecutiveSummary } from "@/components/executive-summary";
import { Flashcards3D } from "@/components/flashcards3d";
import { PDFExport } from "@/components/pdf-export";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { createSupabaseBrowser } from "@/lib/supabase-browser";

type Tab = "generar" | "examen" | "resumen" | "flashcards";

interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

interface ExamResult {
  score: number;
  total: number;
  percentage: number;
  grade: number;
  answers: Array<{ correct: boolean; userAnswer: number | null; correctAnswer: number }>;
  questionIds?: string[];
}

interface ToastState {
  open: boolean;
  title: string;
  description: string;
  variant: "default" | "destructive" | "success" | "info";
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<Tab>("generar");
  const [subject, setSubject] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [summary, setSummary] = useState("");
  const [examResult, setExamResult] = useState<ExamResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [retryAction, setRetryAction] = useState<(() => void) | null>(null);
  const [errorActionLabel, setErrorActionLabel] = useState("Reintentar");
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<{ id: string; email: string | null } | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const flashcards = useMemo(() => {
    return questions.map((q) => ({
      id: q.id,
      front: q.question,
      back: q.explanation,
      subject,
    }));
  }, [questions, subject]);

  const supabase = createSupabaseBrowser();

  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        setUser({ id: data.session.user.id, email: data.session.user.email ?? null });
        supabase
          .from("profiles")
          .upsert({
            id: data.session.user.id,
            email: data.session.user.email ?? null,
            full_name: data.session.user.user_metadata?.full_name ?? null,
          })
          .then(() => {});
      } else {
        setUser(null);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        setUser({ id: session.user.id, email: session.user.email ?? null });
        supabase
          .from("profiles")
          .upsert({
            id: session.user.id,
            email: session.user.email ?? null,
            full_name: session.user.user_metadata?.full_name ?? null,
          })
          .then(() => {});
      } else if (event === "SIGNED_OUT") {
        setUser(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase]);

  const showToast = useCallback(
    (title: string, description: string, variant: ToastState["variant"] = "default") => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      setToast({ open: true, title, description, variant });
      toastTimerRef.current = setTimeout(() => setToast(null), 4000);
    },
    []
  );

  async function generateTest(params: {
    notes: string;
    subject: string;
    file?: { name: string; mime: string; data: string } | null;
    count?: string;
    difficulty?: "Básico" | "Examen" | "Nivel Dios";
  }) {
    setLoading(true);
    setError("");
    setErrorActionLabel("Reintentar");
    setRetryAction(null);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 90_000);
    try {
      const res = await fetch("/api/generate-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          notes: params.notes,
          subject: params.subject,
          file: params.file,
          count: params.count,
          difficulty: params.difficulty,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        let detail = "";
        try {
          const errData = await res.json();
          if (typeof errData?.error === "string") detail = errData.error;
        } catch {
          // respuesta sin cuerpo JSON
        }
        if (res.status === 401) {
          const msg = detail || "Inicia sesión o crea una cuenta gratuita para generar tests.";
          setError(msg);
          setErrorActionLabel("Iniciar sesión");
          setRetryAction(() => () => {
            window.location.href = "/login?redirectTo=/";
          });
          showToast("Inicia sesión", msg, "info");
          return;
        }
        const retryable =
          res.status === 429 || res.status === 503 || res.status === 504 || res.status >= 500;
        const friendly =
          detail ||
          (res.status === 429
            ? "La IA gratuita está saturada en este momento. Espera unos segundos y pulsa Reintentar."
            : "No se pudo generar el test. Inténtalo de nuevo en unos segundos.");
        setError(friendly);
        if (retryable) {
          setRetryAction(() => () => {
            void generateTest(params);
          });
        }
        showToast("No se pudo generar", friendly, "destructive");
        return;
      }

      const data = await res.json();
      const qs: Question[] = (data.questions || []).map((q: Omit<Question, "id">, i: number) => ({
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
      showToast("Test generado", `Se han creado ${qs.length} preguntas para ${params.subject}.`, "success");
    } catch (err) {
      const aborted = err instanceof DOMException && err.name === "AbortError";
      const friendly = aborted
        ? "La IA gratuita está tardando más de lo normal. Puedes pulsar Reintentar en unos segundos."
        : "No se pudo conectar con la IA. Comprueba tu conexión y pulsa Reintentar.";
      setError(friendly);
      setRetryAction(() => () => {
        void generateTest(params);
      });
      showToast("Error", friendly, "destructive");
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  }

  async function generateSummary(params: { subject: string; notes?: string }): Promise<string> {
    setLoading(true);
    setError("");
    setErrorActionLabel("Reintentar");
    setRetryAction(null);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 90_000);
    try {
      const res = await fetch("/api/summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
        signal: controller.signal,
      });

      if (!res.ok) {
        let detail = "";
        try {
          const errData = await res.json();
          if (typeof errData?.error === "string") detail = errData.error;
        } catch {
          // respuesta sin cuerpo JSON
        }
        if (res.status === 401) {
          const msg = detail || "Inicia sesión o crea una cuenta gratuita para generar resúmenes.";
          setError(msg);
          setErrorActionLabel("Iniciar sesión");
          setRetryAction(() => () => {
            window.location.href = "/login?redirectTo=/";
          });
          showToast("Inicia sesión", msg, "info");
          return "";
        }
        const retryable =
          res.status === 429 || res.status === 503 || res.status === 504 || res.status >= 500;
        const friendly =
          detail ||
          (res.status === 429
            ? "La IA gratuita está saturada en este momento. Espera unos segundos y pulsa Reintentar."
            : "No se pudo generar el resumen. Inténtalo de nuevo en unos segundos.");
        setError(friendly);
        if (retryable) {
          setRetryAction(() => () => {
            void generateSummary(params);
          });
        }
        showToast("Error", friendly, "destructive");
        return "";
      }

      const data = await res.json();
      const text = data.summary || "";
      setSummary(text);
      showToast("Resumen listo", "Puntos clave generados con IA.", "success");
      return text;
    } catch (err) {
      const aborted = err instanceof DOMException && err.name === "AbortError";
      const friendly = aborted
        ? "La IA gratuita está tardando más de lo normal. Puedes pulsar Reintentar en unos segundos."
        : "No se pudo conectar con la IA. Comprueba tu conexión y pulsa Reintentar.";
      setError(friendly);
      setRetryAction(() => () => {
        void generateSummary(params);
      });
      showToast("Error", friendly, "destructive");
      return "";
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  }

  const examExportQuestions = useMemo(() => {
    if (!examResult || questions.length === 0) return [];
    const ids = examResult.questionIds;
    if (!ids || ids.length === 0) return questions;
    const used = new Set(ids);
    return questions.filter((q) => used.has(q.id));
  }, [examResult, questions]);

  const handleExamFinish = useCallback(async (result: ExamResult) => {
    setExamResult(result);

    if (!supabase || !user) return;

    const byId = new Map(questions.map((q) => [q.id, q]));
    const usedIds =
      result.questionIds && result.questionIds.length > 0
        ? result.questionIds
        : questions.map((q) => q.id);
    const usedQuestions = usedIds
      .map((id) => byId.get(id))
      .filter((q): q is Question => Boolean(q));

    setSaving(true);
    let testId: string | null = null;
    try {
      const { data: testData, error: testErr } = await supabase
        .from("tests")
        .insert({
          user_id: user.id,
          title: `Examen: ${subject}`,
          subject,
          score: Math.round(result.score),
          total_questions: usedQuestions.length,
        })
        .select("id")
        .single();

      if (testErr) throw testErr;
      testId = testData.id;

      const testQuestions = usedQuestions.map((q, i) => ({
        test_id: testId,
        question: q.question,
        options: q.options,
        correct_answer: q.correctAnswer,
        user_answer: result.answers[i]?.userAnswer ?? null,
        is_correct: result.answers[i]?.correct ?? null,
        explanation: q.explanation,
      }));
      if (testQuestions.length > 0) {
        const { error: tqErr } = await supabase.from("test_questions").insert(testQuestions);
        if (tqErr) throw tqErr;
      }

      const failedRows = usedQuestions
        .map((q, i) => ({ q, answer: result.answers[i] }))
        .filter(({ answer }) => !answer?.correct)
        .map(({ q, answer }) => ({
          user_id: user.id,
          question: q.question,
          options: q.options,
          correct_answer: q.correctAnswer,
          user_answer: answer?.userAnswer ?? null,
          explanation: q.explanation,
          subject,
          reviewed: false,
        }));
      if (failedRows.length > 0) {
        const { error: fqErr } = await supabase.from("failed_questions").insert(failedRows);
        if (fqErr) throw fqErr;
      }

      showToast(
        "Resultado guardado",
        `Nota ${result.grade.toFixed(1)}/10 guardada en tu historial.`,
        "success",
      );
    } catch (err) {
      console.error("Error guardando en Supabase:", err);
      if (testId) {
        try {
          await supabase.from("tests").delete().eq("id", testId);
        } catch {
          // sin acción
        }
      }
      showToast(
        "No se pudo guardar",
        "Tu nota se ha calculado, pero no se pudo guardar en el historial. Inténtalo de nuevo.",
        "destructive"
      );
    } finally {
      setSaving(false);
    }
  }, [supabase, user, subject, questions, showToast]);

  const tabs: Array<{ key: Tab; label: string; icon: React.ElementType }> = [
    { key: "generar", label: "Generar", icon: FileText },
    { key: "examen", label: "Examen", icon: Film },
    { key: "resumen", label: "Resumen", icon: LayoutGrid },
    { key: "flashcards", label: "Flashcards", icon: ShieldCheck },
  ];

  const hasQuestions = questions.length > 0;

  return (
    <div className="space-y-0">
      {/* Toast */}
      {toast && (
        <div className="fixed top-24 right-4 z-50 w-full max-w-sm">
          <Toast
            open={!!toast}
            onOpenChange={() => setToast(null)}
            variant={toast.variant}
            title={toast.title}
            description={toast.description}
            className="border border-border/50"
          />
        </div>
      )}

      {/* Hero */}
      <section className="relative rounded-3xl border-glow p-6 md:p-12 shadow-2xl overflow-hidden animate-enter">
        <div className="absolute -inset-px blur-[80px] bg-gradient-to-tr from-primary/20 via-transparent to-transparent opacity-60 dark:from-primary/30"></div>
        <div className="absolute -inset-px blur-[60px] bg-gradient-to-bl from-amber-500/10 to-transparent opacity-40 dark:from-amber-500/5"></div>
        <div className="relative z-10 max-w-4xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold mb-4 animate-pulse-soft">
                <Zap className="h-3 w-3" /> Gratis · 0 €
              </div>
              <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground text-balance leading-tight font-heading">
                StudyHub <span className="text-accent">Pro</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mt-4 max-w-xl leading-relaxed font-body">
                Genera tests, flashcards y resúmenes con IA. Sube apuntes, fotos de la pizarra o pega texto.
                Diseñado para estudiantes del sistema educativo español.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 justify-center md:justify-end">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl border border-input bg-background text-xs sm:text-sm font-medium hover:bg-muted transition-all"
              >
                <GraduationCap className="h-4 w-4" /> Panel
              </Link>
              <Link
                href="/review-failures"
                className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl border border-input bg-background text-xs sm:text-sm font-medium hover:bg-muted transition-all"
              >
                <ShieldCheck className="h-4 w-4" /> Repaso
              </Link>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap justify-center gap-1 rounded-2xl border border-border/50 bg-secondary/40 p-1 w-full">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all",
                  activeTab === tab.key
                    ? "bg-primary text-primary-foreground shadow-sm shadow-primary/30"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/30",
                )}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {error && (
        <div className="mt-4 rounded-xl p-4 bg-destructive/5 border border-destructive/10 text-sm text-destructive animate-enter flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <span>{error}</span>
          {retryAction && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => retryAction()}
              disabled={loading}
              className="shrink-0"
            >
              <RefreshCw className={cn("h-3.5 w-3.5 mr-2", loading && "animate-spin")} />
              {errorActionLabel}
            </Button>
          )}
        </div>
      )}

      <div className="space-y-8">
        {/* Tab: Generar */}
        {activeTab === "generar" && (
          <div className="stagger-item">
            <MultimodalUpload onGenerate={generateTest} onToast={showToast} />
          </div>
        )}

        {/* Tab: Examen */}
        {activeTab === "examen" && hasQuestions && (
          <div className="stagger-item">
            <ExamMode
              questions={questions}
              subject={subject}
              onFinish={handleExamFinish}
              onToast={showToast}
            />
          </div>
        )}

        {/* Tab: Resumen */}
        {activeTab === "resumen" && hasQuestions && (
          <div className="stagger-item">
            <ExecutiveSummary
              subject={subject}
              notes={questions.map((q) => `${q.question}\n${q.explanation}`).join("\n\n")}
              questions={questions}
              summary={summary}
              onGenerateSummary={generateSummary}
              onToast={showToast}
            />
          </div>
        )}

        {/* Tab: Flashcards */}
        {activeTab === "flashcards" && hasQuestions && (
          <div className="stagger-item">
            <Flashcards3D cards={flashcards} subject={subject} onToast={showToast} />
          </div>
        )}

        {/* Estados vacíos */}
        {activeTab !== "generar" && !hasQuestions && (
          <Card className="rounded-3xl border-glow p-12 text-center shadow-2xl animate-enter">
            <CardContent className="space-y-6">
              <div className="flex items-center justify-center">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-4">
                  <Sparkles className="h-8 w-8" />
                </div>
              </div>
              <CardTitle as="h2" className="text-2xl font-bold font-heading">Genera tu primer test</CardTitle>
              <CardDescription className="text-muted-foreground max-w-md mx-auto font-body">
                Ve a la pestaña <strong className="text-foreground font-body">Generar</strong>, sube tus apuntes o pega el texto,
                y desbloquea el examen, el resumen y las flashcards.
              </CardDescription>
              <CardFooter>
                <Button
                  onClick={() => setActiveTab("generar")}
                  className="w-full py-3 text-lg variant-glow font-body"
                >
                  <FileType className="h-4 w-4 mr-2" /> Ir a Generar
                </Button>
              </CardFooter>
            </CardContent>
          </Card>
        )}

        {/* Resultados de examen y exportación */}
        {examResult && questions.length > 0 && (
          <div className="grid gap-8 md:grid-cols-12 animate-enter">
            <div className="md:col-span-4 lg:col-span-3">
              <PDFExport
                title={`Examen: ${subject}`}
                subject={subject}
                questions={examExportQuestions}
                results={examResult}
                onToast={showToast}
              />
            </div>
            <div className="md:col-span-8 lg:col-span-9">
              <Card className="rounded-3xl border-glow p-6 md:p-8 shadow-2xl">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle as="h2" className="text-xl font-bold font-heading">Resultado del examen</CardTitle>
                      <CardDescription className="font-body">
                        Tu puntuación final y detalle de respuestas.
                      </CardDescription>
                    </div>
                    <Badge
                      variant={
                        examResult.grade >= 7 ? "success" : examResult.grade >= 5 ? "warning" : "destructive"
                      }
                      className="text-xs font-bold font-body"
                    >
                      {examResult.grade >= 7 ? "Aprobado" : examResult.grade >= 5 ? "Suficiente" : "Suspenso"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-4">
                    {[
                      { label: "Nota", value: examResult.grade.toFixed(1) + "/10", color: "text-primary" },
                      {
                        label: "Aciertos",
                        value: examResult.answers.filter((a) => a.correct).length,
                        color: "text-green-600",
                      },
                      { label: "Total", value: examResult.total, color: "text-muted-foreground" },
                      { label: "Porcentaje", value: examResult.percentage + "%", color: "text-amber-600" },
                    ].map((stat, i) => (
                      <div
                        key={i}
                        className="rounded-2xl p-5 bg-secondary/40 border border-border/50 text-center"
                      >
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 font-body">
                          {stat.label}
                        </p>
                        <p className={cn("text-3xl font-bold font-heading", stat.color)}>{stat.value}</p>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm font-body">
                      <span className="text-muted-foreground">Dominio del tema</span>
                      <span className="font-medium">{examResult.percentage}%</span>
                    </div>
                    <Progress value={examResult.percentage} className="h-2.5" />
                  </div>
                  {saving && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-secondary/40 text-sm text-muted-foreground font-body">
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Guardando resultado en tu perfil…
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {!examResult && questions.length > 0 && activeTab !== "generar" && activeTab !== "examen" && (
          <div className="border-t border-border/50 pt-8">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-4 font-body">
              Ve a la pestaña Examen para realizar el test y ver tu resultado.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
