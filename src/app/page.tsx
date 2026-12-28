"use client";

import { useState, useCallback } from "react";
import { Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot, ClipboardList, FileText, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export default function HomePage() {
  const [notes, setNotes] = useState("");
  const [subject, setSubject] = useState("");
  const [generating, setGenerating] = useState(false);
  const [questions, setQuestions] = useState<Array<{ question: string; options: string[]; correctAnswer: number; explanation: string }>>([]);
  const [error, setError] = useState("");

  const placeholderNotes = `Ejemplo de apuntes:
La Revolución Francesa comenzó en 1789 con la toma de la Bastilla.
Sus causas principales fueron la crisis económica, la desigualdad social y las ideas ilustradas.
Los tres estados eran: clero, nobleza y el tercer estado.
Robespierre fue una figura clave durante el Reinado del Terror.`;

  const generateTest = useCallback(async () => {
    if (!notes.trim()) {
      setError("Pega o sube tus apuntes primero.");
      return;
    }
    if (!subject.trim()) {
      setError("Indica la asignatura.");
      return;
    }
    setGenerating(true);
    setError("");
    try {
      const res = await fetch("/api/generate-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes, subject }),
      });
      if (!res.ok) throw new Error("Error al generar el test");
      const data = await res.json();
      setQuestions(data.questions || []);
    } catch (err) {
      setError("No se pudo generar el test. Intenta de nuevo.");
    } finally {
      setGenerating(false);
    }
  }, [notes, subject]);

  return (
    <div className="space-y-6">
      <div className="max-w-3xl">
        <div className="flex flex-col md:flex-row md:items-end gap-4">
          <div className="flex-1">
            <h1 className="text-3xl font-bold tracking-tight">Generador de tests</h1>
            <p className="text-muted-foreground mt-2">
              Pega tus apuntes o sube un texto y genera un cuestionario tipo test con explicaciones.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">Móvil primero</Badge>
            <Badge variant="outline">Modo oscuro</Badge>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-7 lg:col-span-8">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                <CardTitle className="text-lg">Apuntes</CardTitle>
              </div>
              <CardDescription>Pega el texto de clase o los apuntes de la asignatura.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={placeholderNotes}
                className="min-h-[240px]"
              />
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Asignatura</label>
                  <input
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Ej: Historia, Matemáticas, Biología..."
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
                <Button onClick={generateTest} disabled={generating} className="w-full md:w-auto">
                  {generating ? "Generando..." : <><Sparkles className="h-4 w-4 mr-2" />Generar test</>}
                </Button>
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-5 lg:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Cómo funciona</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-3">
                <div className="flex-shrink-0">
                  <Bot className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">IA gratuita con Gemini</p>
                  <p className="text-xs text-muted-foreground">Genera preguntas de 4 opciones con explicación detallada.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex-shrink-0">
                  <ClipboardList className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Guarda tu progreso</p>
                  <p className="text-xs text-muted-foreground">Notas y preguntas falladas se guardan en Supabase.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex-shrink-0">
                  <Sparkles className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Repaso de fallos</p>
                  <p className="text-xs text-muted-foreground">Repasa solo las preguntas que fallaste.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {questions.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {questions.map((q, i) => (
            <Card key={i} className="flex flex-col">
              <CardHeader>
                <CardTitle className="text-base">Pregunta {i + 1}</CardTitle>
                <CardDescription className="text-sm">{q.question}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-2">
                {q.options.map((opt, j) => (
                  <div key={j} className={`p-2 rounded-md border text-sm ${j === q.correctAnswer ? "bg-green-50 border-green-200 text-green-900" : "bg-secondary text-secondary-foreground"}`}>
                    <span className="font-mono text-xs font-bold mr-2">{String.fromCharCode(65 + j)}.</span>
                    {opt}
                  </div>
                ))}
              </CardContent>
              <CardFooter className="pt-3">
                <Badge variant="outline" className="text-xs">Respuesta correcta: {String.fromCharCode(65 + q.correctAnswer)}</Badge>
                <p className="text-xs text-muted-foreground mt-2">{q.explanation}</p>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
