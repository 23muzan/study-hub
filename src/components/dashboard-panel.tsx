"use client";

import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  TrendingUp,
  CheckCircle,
  Clock,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";

interface StatCardProps {
  title: string;
  value: string | number;
  delta?: string;
  Icon: React.ElementType;
}

function StatCard({ title, value, delta, Icon }: StatCardProps) {
  return (
    <div className="rounded-xl border border-card bg-card p-4 shadow-sm transition-all hover:shadow-md">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Icon className="h-5 w-5 text-muted-foreground" />
          <p className="text-sm text-muted-foreground font-body">{title}</p>
        </div>
        <p className="text-xl font-bold font-heading">{value}</p>
      </div>
      {delta && (
        <p className="text-xs text-muted-foreground font-body">{delta}</p>
      )}
    </div>
  );
}

export interface DashboardPanelProps {
  stats: Array<{ name: string; average: number; failed: number; tests: number }>;
  recentTests: Array<{ title: string; score: number; total: number; subject: string; date: string }>;
}

export function DashboardPanel({ stats, recentTests }: DashboardPanelProps) {
  const totalTests = stats.reduce((acc, s) => acc + s.tests, 0);
  const avgScore =
    stats.length > 0
      ? Math.round(
          (stats.reduce((acc, s) => acc + s.average, 0) / stats.length) *
            100,
        ) / 100
      : 0;
  const totalFailed = stats.reduce((acc, s) => acc + s.failed, 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="Tests realizados"
          value={totalTests}
          Icon={BookOpen}
        />
        <StatCard
          title="Nota media"
          value={`${avgScore}%`}
          delta="vs. mes anterior"
          Icon={TrendingUp}
        />
        <StatCard
          title="Preguntas falladas"
          value={totalFailed}
          Icon={AlertCircle}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {stats.map((s) => {
          const correctPercent = Math.max(0, s.average);
          return (
            <div key={s.name} className="rounded-xl border border-card bg-card p-4 shadow-sm transition-all hover:shadow-md">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold font-body">{s.name}</h3>
                <Badge variant="secondary" className="font-body">
                  {s.tests} test{s.tests !== 1 ? "s" : ""}
                </Badge>
              </div>
              <div className="mb-2">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground font-body">Nota media</span>
                  <span className="font-semibold font-heading">{s.average}%</span>
                </div>
                <Progress value={correctPercent} />
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground font-body">
                <span>{s.failed} preguntas falladas</span>
                <span className="font-heading">{Math.max(0, 100 - correctPercent)}% de mejora</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-card bg-card p-4 shadow-sm transition-all hover:shadow-md">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold flex items-center gap-2 font-heading">
            <Clock className="h-4 w-4" />
            Tests recientes
          </h3>
          <Link href="/dashboard" className="text-xs text-primary hover:underline font-body">
            Ver todos
          </Link>
        </div>
        <div className="space-y-3">
          {recentTests.length > 0 ? (
            recentTests.map((t) => (
              <div key={t.title} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                <div className="flex items-center gap-3 flex-1">
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-xs font-medium font-body">
                    {t.date.slice(-2)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate font-body">{t.title}</p>
                    <p className="text-xs text-muted-foreground truncate font-body">{t.subject}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="font-semibold font-heading">{t.score}/{t.total}</span>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4 font-body">
              Aún no hay tests realizados. Genera tu primer test desde el inicio.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
