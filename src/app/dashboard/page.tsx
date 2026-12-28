"use client";

import { useState, useEffect } from "react";
import { BookOpen, TrendingUp, Clock, AlertCircle, CheckCircle2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";
import { createSupabaseBrowser } from "@/lib/supabase-browser";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  delta?: string;
  Icon: React.ElementType;
}

function StatCard({ title, value, delta, Icon }: StatCardProps) {
  return (
    <div className="rounded-xl border border-card bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Icon className="h-5 w-5 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">{title}</p>
        </div>
        <p className="text-xl font-semibold">{value}</p>
      </div>
      {delta && (
        <p className="text-xs text-muted-foreground">{delta}</p>
      )}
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

export default function DashboardPage() {
  const [stats, setStats] = useState<Array<{ name: string; average: number; failed: number; tests: number }>>([]);
  const [recentTests, setRecentTests] = useState<TestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
        return;
      }

      const userId = data.session.user.id;

      // Obtener tests del usuario
      const { data: tests, error: testsErr } = await supabase
        .from("tests")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (testsErr) {
        setError("No se pudieron cargar los tests.");
        setLoading(false);
        return;
      }

      const testsList = (tests || []) as TestRow[];

      // Calcular estadísticas por asignatura
      const subjectMap = new Map<string, { scores: number[]; failed: number; count: number }>();
      testsList.forEach((t) => {
        if (!subjectMap.has(t.subject)) {
          subjectMap.set(t.subject, { scores: [], failed: 0, count: 0 });
        }
        const entry = subjectMap.get(t.subject)!;
        entry.scores.push(t.score);
        entry.count += 1;
        // failed = preguntas falladas aproximadas: total - score
        entry.failed += Math.max(0, t.total_questions - t.score);
      });

      const statsArray = Array.from(subjectMap.entries()).map(([name, entry]) => ({
        name,
        average: entry.scores.length
          ? Math.round((entry.scores.reduce((a, b) => a + b, 0) / entry.scores.length) * 100) / 100
          : 0,
        failed: entry.failed,
        tests: entry.count,
      }));

      setStats(statsArray);
      setRecentTests(testsList.slice(0, 6));
      setLoading(false);
    });
  }, [supabase]);

  const totalTests = stats.reduce((acc, s) => acc + s.tests, 0);
  const avgScore =
    stats.length > 0
      ? Math.round(
          (stats.reduce((acc, s) => acc + s.average, 0) / stats.length) *
            100,
        ) / 100
      : 0;
  const totalFailed = stats.reduce((acc, s) => acc + s.failed, 0);

  const deleteTest = async (id: string) => {
    if (!window.confirm("¿Eliminar este test?")) return;
    if (!supabase) return;
    const { error: err } = await supabase.from("tests").delete().eq("id", id);
    if (err) {
      setError("No se pudo eliminar el test.");
      return;
    }
    // Recargar
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4">
        <div className="text-muted-foreground">Cargando tu panel…</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Panel de estudio</h1>
          <p className="text-muted-foreground">Tu progreso por asignatura y notas recientes.</p>
        </div>
        <Button onClick={() => window.location.reload()} className="hidden sm:inline-flex">
          <BookOpen className="mr-2 h-4 w-4" /> Actualizar
        </Button>
      </div>

      {error && (
        <div className="rounded-lg p-3 bg-destructive/10 border border-destructive/20 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="Tests realizados"
          value={totalTests}
          Icon={BookOpen}
        />
        <StatCard
          title="Nota media"
          value={`${avgScore}%`}
          delta="Promedio general"
          Icon={TrendingUp}
        />
        <StatCard
          title="Preguntas falladas"
          value={totalFailed}
          Icon={AlertCircle}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {stats.length > 0 ? (
          stats.map((s) => {
            const correctPercent = Math.max(0, s.average);
            return (
              <div key={s.name} className="rounded-xl border border-card bg-card p-4 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold">{s.name}</h3>
                  <Badge variant="secondary">{s.tests} test{s.tests !== 1 ? "s" : ""}</Badge>
                </div>
                <div className="mb-2">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">Nota media</span>
                    <span className="font-semibold">{s.average}%</span>
                  </div>
                  <Progress value={correctPercent} />
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{s.failed} preguntas falladas</span>
                  <span>{Math.max(0, 100 - correctPercent)}% de mejora</span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full rounded-xl border border-card bg-card p-8 text-center">
            <p className="text-muted-foreground">Aún no hay tests realizados. Genera tu primer test desde el inicio.</p>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-card bg-card p-4 shadow-sm">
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
                  <span className={`text-xs font-semibold ${t.score / t.total_questions >= 0.7 ? "text-green-600" : "text-amber-600"}`}>
                    {t.score}/{t.total_questions}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => deleteTest(t.id)}
                    className="p-1"
                    title="Eliminar test"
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
