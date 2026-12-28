"use client";

import { useState } from "react";
import { Printer, CheckCircle2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface PDFExportProps {
  title: string;
  subject: string;
  questions: Array<{
    question: string;
    options: string[];
    correctAnswer: number;
    explanation: string;
  }>;
  results?: {
    score: number;
    total: number;
    percentage: number;
    grade: number;
  };
  onToast?: (title: string, description: string, variant?: "default" | "destructive" | "success" | "info") => void;
}

export function PDFExport({ title, subject, questions, results, onToast }: PDFExportProps) {
  const [printed, setPrinted] = useState(false);

  const handlePrint = () => {
    setPrinted(true);
    window.print();
    setTimeout(() => setPrinted(false), 1500);
    onToast?.("Imprimiendo", "Se abrira el dialogo de impresion para guardar como PDF.", "info");
  };

  return (
    <Card className="rounded-3xl border-glow p-6 md:p-8 shadow-2xl" data-variant="border-glow">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-2">
          <Download className="h-5 w-5 text-primary" />
          <CardTitle className="text-xl font-bold">Exportar a PDF / Imprimir</CardTitle>
        </div>
        <CardDescription>
          Genera una hoja de examen limpia con las preguntas y soluciones.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="rounded-xl border border-border/50 bg-secondary/40 p-4">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
            Vista previa de la hoja de examen
          </p>
          <div className="grid gap-3">
            <div className="flex items-center justify-between p-3 rounded border border-border/30 bg-background/50">
              <span className="text-sm font-medium text-foreground">{title}</span>
              <span className="text-xs text-muted-foreground">{subject}</span>
            </div>
            {questions.slice(0, 3).map((q, i) => (
              <div key={i} className="p-3 rounded border border-border/30 bg-background/50">
                <p className="text-xs font-semibold text-foreground mb-1">{i + 1}. {q.question}</p>
                {q.options.map((opt, j) => (
                  <div key={j} className="text-[10px] text-muted-foreground pl-3">
                    {String.fromCharCode(65 + j)}. {opt}
                  </div>
                ))}
              </div>
            ))}
            {questions.length > 3 && (
              <p className="text-xs text-muted-foreground text-center italic">
                Y {questions.length - 3} preguntas mas...
              </p>
            )}
          </div>
        </div>
        {results && (
          <div className="flex items-center justify-between p-3 rounded border border-border/30 bg-background/50">
            <span className="text-sm font-medium text-muted-foreground">Nota final</span>
            <span className="text-sm font-bold text-primary">{results.grade.toFixed(1)}/10</span>
          </div>
        )}
      </CardContent>
      <CardFooter>
        <div className="flex gap-2">
          <Button
            onClick={handlePrint}
            disabled={printed}
            className="flex-1 py-3 text-lg variant-glow"
          >
            {printed ? (
              <>
                <CheckCircle2 className="h-4 w-4 mr-2" />
                <span>Impreso</span>
              </>
            ) : (
              <>
                <Printer className="h-4 w-4 mr-2" />
                <span>Imprimir / Guardar PDF</span>
              </>
            )}
          </Button>
          <Button variant="outline" className="flex-1 py-3 text-lg">
            <Download className="h-4 w-4 mr-2" />
            Descargar PDF
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
