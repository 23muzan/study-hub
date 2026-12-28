"use client";

import { DashboardPanel } from "@/components/dashboard-panel";

export default function DashboardPage() {
  // Datos de ejemplo; se conectarán a Supabase tras el login
  const stats = [
    { name: "Matemáticas", average: 78, failed: 6, tests: 4 },
    { name: "Historia", average: 85, failed: 3, tests: 3 },
    { name: "Biología", average: 72, failed: 8, tests: 5 },
    { name: "Lengua", average: 90, failed: 2, tests: 2 },
  ];

  const recentTests = [
    { title: "La Revolución Francesa", score: 8, total: 10, subject: "Historia", date: "28/12" },
    { title: "Ecuaciones de segundo grado", score: 6, total: 10, subject: "Matemáticas", date: "27/12" },
    { title: "La célula eucariota", score: 9, total: 10, subject: "Biología", date: "26/12" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Panel de estudio</h1>
          <p className="text-muted-foreground">Tu progreso por asignatura y notas recientes.</p>
        </div>
      </div>

      <DashboardPanel stats={stats} recentTests={recentTests} />
    </div>
  );
}
