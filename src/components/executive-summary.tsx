"use client";

import { useState } from "react";
import { FileText, Sparkles, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ExecutiveSummaryProps {
  subject: string;
  notes?: string;
  questions?: Array<{ question: string; explanation: string }>;
  onGenerateSummary: (params: { subject: string; notes?: string }) => Promise<string>;
}

export function ExecutiveSummary({ subject, notes, questions, onGenerateSummary }: ExecutiveSummaryProps) {
  const [summary, setSummary] = useState("");
  const [generating, setGenerating] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const generate = async () => {
    setGenerating(true);
    try {
      const text = await onGenerateSummary({ subject, notes });
      setSummary(text);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Card className="rounded-2xl border-glow p-6 md:p-8 shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-bold">Resumen ejecutivo</CardTitle>
            <CardDescription>Puntos clave del tema estructurados para repasar rapido.</CardDescription>
          </div>
          <Badge variant={summary ? "success" : "outline"} className="text-xs">
            {summary ? "Listo" : "Vacio"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {!summary && (
          <div className="flex items-center justify-center py-10 text-muted-foreground">
            <Sparkles className="h-5 w-5 mr-2 opacity-50" />
            <span>Genera un resumen con IA para ver los puntos clave aqui.</span>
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
              <button onClick={() => setExpanded(true)} className="text-xs text-primary underline underline-offset-4 hover:text-primary/80">
                Ver todo
              </button>
            )}
          </div>
        )}
        {summary && questions && questions.length > 0 && (
          <div className="rounded-lg border border-border/50 bg-secondary/40 p-3">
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
          <Button onClick={generate} disabled={generating} className="w-full">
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
          <Button variant="outline" onClick={() => window.print()} className="w-full">
            <FileText className="h-4 w-4 mr-2" /> <span>Imprimir resumen</span>
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
