"use client";

import { useState } from "react";
import { Printer, CheckCircle2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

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
}

export function PDFExport({ title, subject, questions, results }: PDFExportProps) {
  const [printed, setPrinted] = useState(false);

  const handlePrint = () => {
    setPrinted(true);
    window.print();
    setTimeout(() => setPrinted(false), 1500);
  };

  return (
    <Card className="rounded-2xl border-glow p-6 md:p-8 shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl font-bold">Exportar a PDF / Imprimir</CardTitle>
        <CardDescription>
          Genera una hoja de examen limpia con las preguntas y soluciones.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-lg border border-border/50 bg-secondary/40 p-4">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
            Vista previa de la hoja de examen
          </p>
          <div className="grid gap-3">
            <div className="flex items-center justify-between p-2 rounded border border-border/30 bg-background/50">
              <span className="text-sm font-medium">{title}</span>
              <span className="text-xs text-muted-foreground">{subject}</span>
            </div>
            {questions.slice(0, 3).map((q, i) => (
              <div key={i} className="p-2 rounded border border-border/30 bg-background/50">
                <p className="text-xs font-semibold text-foreground">{i + 1}. {q.question}</p>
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
          <div className="flex items-center justify-between p-2 rounded border border-border/30 bg-background/50">
            <span className="text-sm font-medium">Nota final</span>
            <span className="text-sm font-bold text-primary">{results.grade.toFixed(1)}/10</span>
          </div>
        )}
      </CardContent>
      <CardFooter>
        <div className="flex gap-2">
          <Button
            onClick={handlePrint}
            disabled={printed}
            className="flex-1"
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
          <Button variant="outline" className="flex-1">
            <Download className="h-4 w-4 mr-2" /> <span>Descargar PDF</span>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
