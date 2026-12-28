"use client";

import { useState, useCallback } from "react";
import { FileText, Sparkles, CheckCircle, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ExecutiveSummaryProps {
  subject: string;
  notes?: string;
  questions?: Array<{ question: string; explanation: string }>;
  onGenerateSummary: (params: { subject: string; notes?: string }) => Promise<string>;
  onToast?: (title: string, description: string, variant?: "default" | "destructive" | "success" | "info") => void;
}

export function ExecutiveSummary({ subject, notes, questions, onGenerateSummary, onToast }: ExecutiveSummaryProps) {
  const [summary, setSummary] = useState("");
  const [generating, setGenerating] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const generate = useCallback(async () => {
    setGenerating(true);
    try {
      const text = await onGenerateSummary({ subject, notes });
      setSummary(text);
    } finally {
      setGenerating(false);
    }
  }, [subject, notes, onGenerateSummary]);

  return (
    <Card className="rounded-3xl border-glow p-6 md:p-8 shadow-2xl" data-variant="border-glow">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            <CardTitle className="text-xl font-bold">Resumen ejecutivo</CardTitle>
          </div>
          <Badge variant={summary ? "success" : "outline"} className="text-xs font-bold">
            {summary ? "Listo" : "Vacio"}
          </Badge>
        </div>
        <CardDescription>Puntos clave del tema estructurados para repasar rapido.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {!summary && (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground animate-enter">
            <Sparkles className="h-8 w-8 mb-3 text-primary opacity-40" />
            <p>Genera un resumen con IA para ver los puntos clave aqui.</p>
          </div>
        )}
        {summary && (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Puntos clave</span>
              <Button variant="ghost" size="icon" onClick={() => setExpanded(!expanded)}>
                {expanded ? <CheckCircle className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
              </Button>
            </div>
            <div
              className={cn(
                "prose prose-sm max-w-none text-muted-foreground leading-relaxed",
                expanded ? "max-h-none opacity-100" : "max-h-32 overflow-hidden opacity-90 transition-all duration-300",
              )}
            >
              {summary.split("\n").filter(Boolean).map((line, i) => (
                <p key={i} className="my-2 flex items-start gap-2">
                  <span className="flex-shrink-0 mt-1 text-primary font-bold">•</span>
                  {line}
                </p>
              ))}
            </div>
            {!expanded && (
              <button onClick={() => setExpanded(true)} className="text-xs text-primary underline underline-offset-4 hover:text-primary/80 transition-colors">
                Ver todo
              </button>
            )}
          </div>
        )}
        {summary && questions && questions.length > 0 && (
          <div className="rounded-xl border border-border/50 bg-secondary/40 p-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
              Relacionado con el examen generado
            </p>
            <p className="text-sm text-muted-foreground">
              Este resumen complementa las {questions.length} preguntas del test. Repasa los puntos clave antes de hacer el examen.
            </p>
          </div>
        )}
      </CardContent>
      <CardFooter>
        {!summary ? (
          <Button
            onClick={generate}
            disabled={generating}
            className="w-full py-3 text-lg variant-glow"
          >
            {generating ? (
              <>
                <Sparkles className="h-4 w-4 animate-spin mr-2" />
                <span>Generando</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                <span>Generar resumen con IA</span>
              </>
            )}
          </Button>
        ) : (
          <Button variant="outline" onClick={() => window.print()} className="w-full py-3 text-lg">
            <Printer className="h-4 w-4 mr-2" /> Imprimir resumen
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
