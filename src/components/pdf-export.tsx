"use client";

import { useEffect, useRef, useState } from "react";
import { Printer, CheckCircle2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { buildPrintSheetHtml } from "@/lib/print-sheet";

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
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  const handlePrint = () => {
    // Hoja de examen limpia en una ventana aparte (sin menús ni botones de la app).
    const printWindow = window.open("", "_blank", "width=900,height=1000");
    if (!printWindow) {
      onToast?.(
        "Ventana bloqueada",
        "Permite las ventanas emergentes para imprimir o guardar el examen en PDF.",
        "destructive"
      );
      return;
    }

    printWindow.document.open();
    printWindow.document.write(
      buildPrintSheetHtml({
        title,
        subject,
        questions,
        results: results ? { grade: results.grade } : undefined,
      })
    );
    printWindow.document.close();

    setPrinted(true);
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(() => setPrinted(false), 1500);

    onToast?.(
      "Preparando impresión",
      "En el diálogo del navegador elige «Guardar como PDF» o tu impresora.",
      "info"
    );

    // Da tiempo a que la ventana pinte la hoja antes de abrir el diálogo.
    setTimeout(() => {
      try {
        printWindow.focus();
        printWindow.print();
      } catch {
        // Si el navegador bloquea la impresión automática, el usuario puede usar Ctrl+P.
      }
    }, 150);
  };

  return (
    <Card className="rounded-3xl border-glow p-6 md:p-8 shadow-2xl" data-variant="border-glow">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-2">
          <Download className="h-5 w-5 text-primary" />
          <CardTitle className="text-xl font-bold">Exportar a PDF / Imprimir</CardTitle>
        </div>
        <CardDescription>
          Genera una hoja de examen limpia con las preguntas y el solucionario.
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
                Y {questions.length - 3} preguntas más…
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
        <Button
          type="button"
          onClick={handlePrint}
          disabled={printed || questions.length === 0}
          className="flex-1 py-3 text-lg variant-glow"
        >
          {printed ? (
            <>
              <CheckCircle2 className="h-4 w-4 mr-2" />
              <span>Hoja preparada</span>
            </>
          ) : (
            <>
              <Printer className="h-4 w-4 mr-2" />
              <span>Imprimir / Guardar PDF</span>
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
