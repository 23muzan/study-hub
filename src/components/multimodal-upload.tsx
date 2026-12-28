"use client";

import { useState, useCallback } from "react";
import { Plus, FileText, Image, Image as ImageIcon, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

type FileKind = "pdf" | "image" | "text";

interface MultimodalUploadProps {
  onGenerate: (params: { notes: string; subject: string; file?: { name: string; mime: string; data: string } | null }) => void | Promise<void>;
}

export function MultimodalUpload({ onGenerate }: MultimodalUploadProps) {
  const [subject, setSubject] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<{ name: string; mime: string; data: string } | null>(null);
  const [kind, setKind] = useState<FileKind>("text");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  const handleFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!["application/pdf", "image/jpeg", "image/png", "image/webp"].includes(f.type)) {
      setError("Solo se permiten PDF, JPG, PNG y WEBP.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setFile({ name: f.name, mime: f.type, data: reader.result as string });
      setKind(f.type === "application/pdf" ? "pdf" : "image");
      setError("");
    };
    reader.readAsDataURL(f);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (!f) return;
    if (!["application/pdf", "image/jpeg", "image/png", "image/webp"].includes(f.type)) {
      setError("Solo se permiten PDF, JPG, PNG y WEBP.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setFile({ name: f.name, mime: f.type, data: reader.result as string });
      setKind(f.type === "application/pdf" ? "pdf" : "image");
      setError("");
    };
    reader.readAsDataURL(f);
  }, []);

  const removeFile = () => {
    setFile(null);
    setKind("text");
    setError("");
  };

  const handleGenerate = async () => {
    if (!notes.trim() && !file) {
      setError("Pega texto, sube un archivo o ambos.");
      return;
    }
    if (!subject.trim()) {
      setError("Indica la asignatura.");
      return;
    }
    setGenerating(true);
    setError("");
    try {
      onGenerate({ notes, subject, file });
    } finally {
      setGenerating(false);
    }
  };

  const iconByKind: Record<FileKind, React.ElementType> = {
    pdf: FileTypeIcon,
    image: ImageIcon,
    text: FileText,
  };
  const Icon = iconByKind[kind];

  return (
    <Card className="rounded-2xl border-glow p-6 md:p-8 shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <CardTitle className="text-xl font-bold">Entrada multimodal</CardTitle>
            <CardDescription>
              Pega texto, sube una foto de apuntes/pizarra o un PDF. Se envía directamente a Gemini.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={kind === "text" ? "default" : "outline"}>
              {kind === "text" ? "Texto" : kind === "pdf" ? "PDF" : "Imagen"}
            </Badge>
            <Badge variant="secondary">Gemini nativo</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-4 md:grid-cols-12">
          <div className="md:col-span-7 lg:col-span-8 space-y-3">
            <Label htmlFor="notes">Apuntes / Texto</Label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Pega aquí el tema, apuntes de clase o transcripción..."
              className="min-h-[200px] rounded-xl border border-input bg-background px-4 py-3 text-sm focus-visible:ring-2 focus-visible:ring-ring transition-all"
              spellCheck={false}
            />
          </div>
          <div className="md:col-span-5 lg:col-span-4 space-y-3">
            <Label htmlFor="subject">Asignatura</Label>
            <Input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Ej: Historia, Matemáticas..."
              className="rounded-xl"
            />
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-muted-foreground">Archivo:</span>
              {file ? (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-input bg-secondary/50 text-sm">
                  <Icon className="h-4 w-4" />
                  <span className="truncate">{file.name}</span>
                  <button onClick={removeFile} className="ml-2 text-muted-foreground hover:text-destructive">
                    ✕
                  </button>
                </div>
              ) : (
                <span className="text-xs text-muted-foreground">Ninguno</span>
              )}
            </div>
          </div>
        </div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDragLeave={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className="rounded-xl border-2 border-dashed border-input bg-secondary/40 p-6 text-center transition-all hover:border-primary hover:bg-secondary/60"
        >
          <div className="flex flex-col items-center gap-2">
            <Plus className="h-6 w-6 text-muted-foreground" />
            <p className="text-sm font-medium">Arrastra y suelta un archivo aquí</p>
            <p className="text-xs text-muted-foreground">PDF, JPG, PNG, WEBP · hasta ~20 MB</p>
          </div>
          <input type="file" accept=".pdf,.jpg,.png,.webp" onChange={handleFile} className="hidden" />
          <button
            onClick={() => {
              const el = document.querySelector('input[type="file"]');
              if (el) (el as HTMLInputElement).click();
            }}
            className="mt-3 text-xs text-primary underline underline-offset-4 hover:text-primary/80"
          >
            o examinar archivos
          </button>
        </div>

        {error && (
          <div className="rounded-lg p-3 bg-destructive/10 border border-destructive/20 text-sm text-destructive">
            {error}
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button
          onClick={handleGenerate}
          disabled={generating || (!notes.trim() && !file)}
          className="w-full lg:w-auto"
        >
          {generating ? (
            <>
              <Clock className="h-4 w-4 animate-spin mr-2" />
              Generando con IA
            </>
          ) : (
            <>
              <SparklesIcon className="h-4 w-4 mr-2" />
              Generar examen
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}

function FileTypeIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  );
}

function SparklesIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M18.4 3.2a.7.7 0 0 0-.99.22l-2.44 4.57a.7.7 0 0 1-.99.22l-2.44-4.57a.7.7 0 0 0-.99-.22l-1.58 5.15a.7.7 0 0 1-.99.22l-4.88-1.79a.7.7 0 0 0-.99.22l-1.33 5.5a.7.7 0 0 0 .99.22l4.38-1.6a.7.7 0 0 1 .99.22l2.44 4.57a.7.7 0 0 1-.99.22l-2.44-4.57a.7.7 0 0 0-.99-.22l-1.58 5.15a.7.7 0 0 0 .99.22l4.88-1.79a.7.7 0 0 1 .99.22l2.44-4.57a.7.7 0 0 0 .99-.22l-1.33-5.5a.7.7 0 0 1 .99-.22l4.38 1.6a.7.7 0 0 0 .99-.22l1.58-5.15a.7.7 0 0 0-.99-.22l-4.88 1.79a.7.7 0 0 1-.99-.22l-2.44 4.57a.7.7 0 0 0 .99.22l2.44-4.57a.7.7 0 0 1 .99-.22z" />
    </svg>
  );
}
