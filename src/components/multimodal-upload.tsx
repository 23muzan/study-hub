"use client";

import { useState, useCallback, useRef } from "react";
import { Plus, FileText, Clock, File, Image as ImageAlt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input, Textarea } from "@/components/ui/input";

type FileKind = "pdf" | "image" | "text";
export type GenerateDifficulty = "Básico" | "Examen" | "Nivel Dios";

const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024;
const QUESTION_COUNT_OPTIONS = ["5", "10", "15", "20"] as const;
const DIFFICULTY_OPTIONS: GenerateDifficulty[] = ["Básico", "Examen", "Nivel Dios"];

interface MultimodalUploadProps {
  onGenerate: (params: {
    notes: string;
    subject: string;
    file?: { name: string; mime: string; data: string } | null;
    count?: string;
    difficulty?: GenerateDifficulty;
  }) => Promise<void> | void;
  onToast?: (title: string, description: string, variant?: "default" | "destructive" | "success" | "info") => void;
}

export function MultimodalUpload({ onGenerate, onToast }: MultimodalUploadProps) {
  const [subject, setSubject] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<{ name: string; mime: string; data: string } | null>(null);
  const [kind, setKind] = useState<FileKind>("text");
  const [count, setCount] = useState<string>("10");
  const [difficulty, setDifficulty] = useState<GenerateDifficulty>("Examen");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadFile = useCallback((f: File) => {
    if (!ALLOWED_TYPES.includes(f.type)) {
      setError("Solo se permiten PDF, JPG, PNG y WEBP.");
      onToast?.("Tipo no permitido", "Solo PDF, JPG, PNG y WEBP.", "destructive");
      return;
    }
    if (f.size > MAX_FILE_SIZE_BYTES) {
      const msg = "El archivo supera el límite de 8 MB. Prueba con un archivo más pequeño.";
      setError(msg);
      onToast?.("Archivo demasiado grande", msg, "destructive");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setFile({ name: f.name, mime: f.type, data: reader.result as string });
      setKind(f.type === "application/pdf" ? "pdf" : "image");
      setError("");
      onToast?.("Archivo cargado", f.name, "success");
    };
    reader.readAsDataURL(f);
  }, [onToast]);

  const handleFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    loadFile(f);
    // Permite volver a seleccionar el mismo archivo si se cambia.
    e.target.value = "";
  }, [loadFile]);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (!f) return;
    loadFile(f);
  }, [loadFile]);

  const removeFile = () => {
    setFile(null);
    setKind("text");
    setError("");
  };

  const handleGenerate = async () => {
    if (!notes.trim() && !file) {
      setError("Pega texto, sube un archivo o ambos.");
      onToast?.("Faltan datos", "Pega texto o sube un archivo primero.", "destructive");
      return;
    }
    if (!subject.trim()) {
      setError("Indica la asignatura.");
      onToast?.("Falta la asignatura", "Escribe el nombre de la asignatura.", "destructive");
      return;
    }
    setGenerating(true);
    setError("");
    try {
      await onGenerate({ notes, subject, file, count, difficulty });
    } finally {
      setGenerating(false);
    }
  };

  const iconByKind: Record<FileKind, React.ElementType> = {
    pdf: File,
    image: ImageAlt,
    text: FileText,
  };
  const Icon = iconByKind[kind];

  return (
    <Card className="rounded-3xl border-glow p-6 md:p-8 shadow-2xl">
      <CardHeader className="pb-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold mb-3">
              {kind === "text" ? (
                <FileText className="h-3 w-3" />
              ) : kind === "pdf" ? (
                <File className="h-3 w-3" />
              ) : (
                <ImageAlt className="h-3 w-3" />
              )}
              {kind === "text" ? "Texto" : kind === "pdf" ? "PDF" : "Imagen"}
            </div>
            <CardTitle as="h2" className="text-xl font-bold font-heading">Entrada multimodal</CardTitle>
            <CardDescription className="font-body">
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
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-12">
          <div className="md:col-span-7 lg:col-span-8 space-y-2">
            <Label htmlFor="notes" className="block">
              Apuntes / Texto
            </Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Pega aquí el tema, apuntes de clase o transcripción…"
              className="min-h-[220px] resize-y rounded-xl font-body"
              spellCheck={false}
            />
          </div>
          <div className="md:col-span-5 lg:col-span-4 space-y-3">
            <div className="space-y-2">
              <Label htmlFor="subject" className="block font-body">
                Asignatura
              </Label>
              <Input
                id="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Ej: Historia, Matemáticas…"
                className="rounded-xl font-body"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="question-count" className="text-xs text-muted-foreground">
                  Nº de preguntas
                </Label>
                <select
                  id="question-count"
                  value={count}
                  onChange={(e) => setCount(e.target.value)}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {QUESTION_COUNT_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c} preguntas
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="question-difficulty" className="text-xs text-muted-foreground">
                  Dificultad
                </Label>
                <select
                  id="question-difficulty"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as GenerateDifficulty)}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {DIFFICULTY_OPTIONS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs font-medium text-muted-foreground">Archivo:</span>
              {file ? (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-input bg-secondary/50 text-sm">
                  <Icon className="h-3 w-3" />
                  <span className="truncate">{file.name}</span>
                  <button
                    type="button"
                    aria-label="Quitar archivo"
                    onClick={removeFile}
                    className="ml-2 text-muted-foreground hover:text-destructive transition-colors"
                  >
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
          className="rounded-xl border-2 border-dashed border-input bg-secondary/30 p-8 text-center transition-all hover:border-primary hover:bg-secondary/50 hover:shadow-md"
        >
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary mx-auto">
              <Plus className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-foreground">Arrastra y suelta un archivo aquí</p>
            <p className="text-xs text-muted-foreground">PDF, JPG, PNG, WEBP · hasta 8 MB</p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.jpg,.png,.webp"
            onChange={handleFile}
            className="hidden"
            aria-label="Seleccionar archivo (PDF, JPG, PNG, WEBP)"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 text-xs text-primary underline underline-offset-4 hover:text-primary/80 transition-colors"
          >
            o examinar archivos
          </button>
        </div>

        {error && (
          <div className="rounded-lg p-3 bg-destructive/5 border border-destructive/10 text-sm text-destructive flex items-center gap-2">
            <AlertCircle className="h-4 w-4" />
            {error}
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button
          type="button"
          onClick={handleGenerate}
          disabled={generating || (!notes.trim() && !file)}
          className="w-full lg:w-auto py-3 text-lg variant-glow font-body"
        >
          {generating ? (
            <>
              <Clock className="h-4 w-4 animate-spin mr-2" />
              Generando con IA…
            </>
          ) : (
            <>
              <SparklesIcon className="h-4 w-4 mr-2" />
              Generar examen con IA
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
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

function AlertCircle({ className }: { className?: string }) {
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
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4" />
      <path d="M12 16h.01" />
    </svg>
  );
}
