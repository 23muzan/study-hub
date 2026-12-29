"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, TrendingUp, Clock, CheckCircle2, Trash2, AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { createSupabaseBrowser } from "@/lib/supabase-browser";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  delta?: string;
  Icon: React.ElementType;
  accent?: string;
}

function StatCard({ title, value, delta, Icon, accent = "text-primary" }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-card bg-card p-5 shadow-sm transition-all hover:shadow-md">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10", accent)}>
            <Icon className="h-5 w-5" />
          </span>
          <p className="text-sm text-muted-foreground">{title}</p>
        </div>
      </div>
      <p className="text-3xl font-bold tracking-tight">{value}</p>
      {delta && <p className="text-xs text-muted-foreground mt-1">{delta}</p>}
    </div>
  );
}

interface TestRow {
  id: string;
  title: string;
  subject: string;
  score: number;
  total_questions: number;
  created_at: string;
}

interface FailedRow {
  subject: string | null;
  reviewed: boolean | null;
}

interface SubjectStat {
  name: string;
  average: number;
  failed: number;
  tests: number;
  mastered: number;
  pending: number;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export default function DashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<SubjectStat[]>([]);
  const [recentTests, setRecentTests] = useState<TestRow[]>([]);
  const [globalAverage, setGlobalAverage] = useState(0);
  const [totalTests, setTotalTests] = useState(0);
  const [masteredCount, setMasteredCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const supabase = createSupabaseBrowser();

  const loadData = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      setError("Supabase no está configurado.");
      return;
    }

    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session?.user) {
      setLoading(false);
      router.replace("/login?redirectTo=/dashboard");
      return;
    }

    const userId = sessionData.session.user.id;

    const [testsRes, failedRes] = await Promise.all([
      supabase
        .from("tests")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false }),
      supabase
        .from("failed_questions")
        .select("subject, reviewed")
        .eq("user_id", userId),
    ]);

    if (testsRes.error) {
      setError("No se pudieron cargar los tests.");
      setLoading(false);
      return;
    }

    setError("");
    const testsList = (testsRes.data || []) as TestRow[];
    const failedList = !failedRes.error ? ((failedRes.data || []) as FailedRow[]) : [];

    setRecentTests(testsList.slice(0, 6));
    setTotalTests(testsList.length);

    const percentages = testsList.map((t) =>
      t.total_questions > 0 ? (t.score / t.total_questions) * 100 : 0
    );
    setGlobalAverage(
      percentages.length
        ? round1(percentages.reduce((a, b) => a + b, 0) / percentages.length)
        : 0
    );

    const mastered = failedList.filter((f) => f.reviewed === true).length;
    setMasteredCount(mastered);
    setPendingCount(failedList.length - mastered);

    // Estadísticas por asignatura (tests + preguntas falladas/dominadas)
    const map = new Map<
      string,
      { scores: number[]; failed: number; count: number; mastered: number; pending: number }
    >();

    const ensure = (name: string) => {
      if (!map.has(name)) {
        map.set(name, { scores: [], failed: 0, count: 0, mastered: 0, pending: 0 });
      }
      return map.get(name)!;
    };

    testsList.forEach((t) => {
      const entry = ensure(t.subject || "Sin asignatura");
      const pct = t.total_questions > 0 ? (t.score / t.total_questions) * 100 : 0;
      entry.scores.push(pct);
      entry.count += 1;
      entry.failed += Math.max(0, t.total_questions - t.score);
    });

    failedList.forEach((f) => {
      const entry = ensure(f.subject || "Sin asignatura");
      if (f.reviewed === true) entry.mastered += 1;
      else entry.pending += 1;
    });

    const statsArray: SubjectStat[] = Array.from(map.entries()).map(([name, entry]) => ({
      name,
      average: entry.scores.length
        ? round1(entry.scores.reduce((a, b) => a + b, 0) / entry.scores.length)
        : 0,
      failed: entry.failed,
      tests: entry.count,
      mastered: entry.mastered,
      pending: entry.pending,
    }));

    // Asignaturas con más tests primero
    statsArray.sort((a, b) => b.tests - a.tests || b.pending - a.pending);

    setStats(statsArray);
    setLoading(false);
  }, [supabase, router]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const deleteTest = async (id: string) => {
    if (!window.confirm("¿Eliminar este test?")) return;
    if (!supabase) return;
    const { error: err } = await supabase.from("tests").delete().eq("id", id);
    if (err) {
      setError("No se pudo eliminar el test.");
      return;
    }
    await loadData();
  };

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4">
        <div className="text-muted-foreground">Cargando tu panel…</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pt-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-heading">Panel de estudio</h1>
          <p className="text-muted-foreground font-body">Tu progreso por asignatura y notas recientes.</p>
        </div>
        <Button onClick={handleRefresh} disabled={refreshing} className="hidden sm:inline-flex font-body">
          <RefreshCw className={cn("mr-2 h-4 w-4", refreshing && "animate-spin")} /> Actualizar
        </Button>
      </div>

      {error && (
        <div className="rounded-lg p-3 bg-destructive/10 border border-destructive/20 text-sm text-destructive flex items-center gap-2 font-body">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      )}

      {/* Tarjetas visuales principales */}
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="Nota media global"
          value={`${globalAverage}%`}
          delta={totalTests > 0 ? `Equivale a ${(globalAverage / 10).toFixed(1)}/10` : "Aún no hay tests realizados"}
          Icon={TrendingUp}
        />
        <StatCard
          title="Total de tests"
          value={totalTests}
          delta={totalTests === 1 ? "1 examen completado" : `${totalTests} exámenes completados`}
          Icon={BookOpen}
        />
        <StatCard
          title="Preguntas dominadas"
          value={masteredCount}
          delta={`${pendingCount} ${pendingCount === 1 ? "pendiente" : "pendientes"} de repaso`}
          Icon={CheckCircle2}
          accent="text-green-600"
        />
      </div>

      {/* Progreso desglosado por asignatura */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-muted-foreground" /> Progreso por asignatura
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {stats.length > 0 ? (
            stats.map((s) => (
              <Card key={s.name} className="rounded-2xl border border-card bg-card shadow-sm">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base font-semibold">{s.name}</CardTitle>
                    <Badge variant="secondary">
                      {s.tests} test{s.tests !== 1 ? "s" : ""}
                    </Badge>
                  </div>
                  <CardDescription>
                    {s.tests > 0 ? `Nota media ${s.average}%` : "Sin tests todavía"}
                  </CardDescription>
                </CardHeader>
                <div className="px-6 pb-5 space-y-3">
                  <Progress value={Math.max(0, Math.min(100, s.average))} />
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{s.failed} preguntas falladas en tests</span>
                    <span className="text-green-600 font-medium">{s.mastered} dominadas</span>
                  </div>
                  {s.pending > 0 && (
                    <p className="text-xs text-amber-600">{s.pending} pendiente{s.pending !== 1 ? "s" : ""} de repasar</p>
                  )}
                </div>
              </Card>
            ))
          ) : (
            <div className="col-span-full rounded-2xl border border-card bg-card p-8 text-center">
              <p className="text-muted-foreground">Aún no hay tests realizados. Genera tu primer test desde el inicio.</p>
            </div>
          )}
        </div>
      </div>

      {/* Tests recientes */}
      <div className="rounded-2xl border border-card bg-card p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Tests recientes
          </h3>
        </div>
        <div className="space-y-3">
          {recentTests.length > 0 ? (
            recentTests.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between py-2 border-b border-border/50 last:border-0"
              >
                <div className="flex items-center gap-3 flex-1">
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-xs font-medium">
                    {new Date(t.created_at).toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit" })}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{t.title}</p>
                    <p className="text-xs text-muted-foreground truncate">{t.subject}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "text-xs font-semibold",
                      t.total_questions > 0 && t.score / t.total_questions >= 0.7
                        ? "text-green-600"
                        : "text-amber-600"
                    )}
                  >
                    {t.score}/{t.total_questions}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void deleteTest(t.id)}
                    className="p-1"
                    title="Eliminar test"
                    aria-label={`Eliminar test ${t.title}`}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              Aún no hay tests realizados.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
