"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { Play, RefreshCw, Timer, CheckCircle2, AlertCircle, FileText, ChevronLeft, ChevronRight, Film } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export type Difficulty = "Básico" | "Examen" | "Nivel Dios";

interface ExamModeProps {
  questions: Array<{
    id: string;
    question: string;
    options: string[];
    correctAnswer: number;
    explanation: string;
  }>;
  subject: string;
  onFinish: (result: {
    score: number;
    total: number;
    percentage: number;
    grade: number;
    answers: Array<{ correct: boolean; userAnswer: number | null; correctAnswer: number }>;
  }) => void;
  onToast?: (title: string, description: string, variant?: "default" | "destructive" | "success" | "info") => void;
}

const QUESTION_COUNTS = [5, 10, 15, 20];
const DIFFICULTIES: Difficulty[] = ["Básico", "Examen", "Nivel Dios"];

export function ExamMode({ questions, subject, onFinish, onToast }: ExamModeProps) {
  const [count, setCount] = useState(10);
  const [difficulty, setDifficulty] = useState<Difficulty>("Examen");
  const [penalty, setPenalty] = useState(false);
  const [phase, setPhase] = useState<"setup" | "exam" | "results">("setup");
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [startedAt, setStartedAt] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const examQuestions = questions.slice(0, count);
  const secondsPerQuestion = difficulty === "Básico" ? 60 : difficulty === "Examen" ? 45 : 30;
  const totalSeconds = examQuestions.length * secondsPerQuestion;

  useEffect(() => {
    if (phase === "exam" && timerRunning && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((t) => (t > 0 ? t - 1 : t));
      }, 1000);
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [phase, timerRunning, timeLeft]);

  useEffect(() => {
    if (timeLeft === 0 && phase === "exam") {
      finishExam();
    }
  }, [timeLeft, phase]);

  const startExam = () => {
    setAnswers(Array(examQuestions.length).fill(null));
    setStartedAt(Date.now());
    setTimeLeft(totalSeconds);
    setTimerRunning(true);
    setPhase("exam");
  };

  const finishExam = () => {
    setTimerRunning(false);
    setPhase("results");
  };

  const skipTimer = () => {
    setTimerRunning(false);
    setTimeLeft(0);
  };

  const handleAnswer = (idx: number, ans: number) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[idx] = ans;
      return next;
    });
    if (current < examQuestions.length - 1) {
      setCurrent(current + 1);
    }
  };

  const q = examQuestions[current];
  const progress = ((current + 1) / examQuestions.length) * 100;
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;

  if (phase === "setup") {
    return (
      <Card className="rounded-3xl border-glow p-6 md:p-8 shadow-2xl variant='border-glow'">
        <CardHeader>
          <div className="flex items-center gap-2 mb-3">
            <Film className="h-5 w-5 text-primary" />
            <CardTitle className="text-xl font-bold">Modo Examen</CardTitle>
          </div>
          <CardDescription>
            Simula un examen real del sistema español con cronómetro y puntuación sobre 10.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 md:grid-cols-12">
            <div className="md:col-span-4 lg:col-span-3 space-y-3">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Preguntas</label>
              <div className="flex items-center justify-between">
                {QUESTION_COUNTS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCount(c)}
                    className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all",
                      count === c
                        ? "bg-primary text-primary-foreground shadow-md"
                        : "bg-secondary text-secondary-foreground hover:bg-muted",
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div className="md:col-span-4 lg:col-span-3 space-y-3">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Dificultad</label>
              <div className="space-y-2">
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={cn(
                      "w-full text-left rounded-xl px-3 py-2 text-sm font-medium transition-all border",
                      difficulty === d
                        ? "bg-primary text-primary-foreground border-primary shadow-md"
                        : "bg-secondary text-secondary-foreground border-border hover:bg-muted",
                    )}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div className="md:col-span-4 lg:col-span-3 space-y-3">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Reglas</label>
              <div className="flex items-center gap-3 p-4 rounded-xl border border-input bg-secondary/40">
                <input
                  type="checkbox"
                  checked={penalty}
                  onChange={() => setPenalty(!penalty)}
                  className="rounded border-primary text-primary focus:ring-primary"
                />
                <span className="text-sm">Penalización tipo examen (3 fallos restan 1 acierto)</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Nota calculada sobre 10. Cada 3 respuestas incorrectas restan 1 acierto.
              </p>
            </div>
          </div>
          <div className="bg-card/50 rounded-2xl p-4 border border-border/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">{examQuestions.length} preguntas</span>
              <span className="text-sm font-mono text-muted-foreground">{totalSeconds}s estimados</span>
            </div>
            <Progress value={100} className="h-2" />
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={startExam} className="w-full py-3 text-lg variant-glow">
            <Play className="h-4 w-4 mr-2" /> Iniciar examen
          </Button>
        </CardFooter>
      </Card>
    );
  }

  if (phase === "exam") {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <Timer className="h-5 w-5 text-muted-foreground" />
            <span className="font-mono font-bold text-lg">{mins.toString().padStart(2, "0")}:{secs.toString().padStart(2, "0")}</span>
            {timeLeft <= 30 && <span className="text-destructive font-bold animate-pulse">{timeLeft <= 10 ? "⚡" : ""}</span>}
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={penalty ? "warning" : "secondary"} className="text-xs font-bold">
              {penalty ? "Penalización: ON" : "Sin penalización"}
            </Badge>
            <Button variant="outline" size="sm" onClick={skipTimer}>
              <RefreshCw className="h-3 w-3 mr-1" /> Rendirse
            </Button>
          </div>
        </div>
        <Progress value={progress} className="h-2.5" />
        <div className="text-xs text-muted-foreground text-right">
          Pregunta {current + 1} de {examQuestions.length}
        </div>

        <Card className="rounded-3xl border-glow p-6 md:p-8 shadow-2xl min-h-[420px] variant='border-glow'">
          <CardHeader>
            <CardTitle className="text-lg font-bold">{q.question}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {q.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => handleAnswer(current, i)}
                disabled={answers[current] !== null}
                className={cn(
                  "w-full text-left p-4 rounded-xl border text-sm font-medium transition-all",
                  answers[current] !== null
                    ? answers[current] === i
                      ? answers[current] === q.correctAnswer
                        ? "bg-green-50 border-green-200 text-green-900"
                        : "bg-red-50 border-red-200 text-red-900"
                      : "bg-secondary text-secondary-foreground border-border"
                    : "bg-background border-input hover:bg-muted",
                )}
              >
                <span className="font-mono font-bold mr-3 w-6 text-muted-foreground">
                  {String.fromCharCode(65 + i)}
                </span>
                {opt}
              </button>
            ))}
          </CardContent>
          <CardFooter className="pt-4">
            <Button
              onClick={() => {
                if (current < examQuestions.length - 1) setCurrent(current + 1);
                else finishExam();
              }}
              className="w-full py-3 text-lg"
            >
              {current < examQuestions.length - 1 ? "Siguiente pregunta" : "Finalizar examen"}
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  // Results
  let correct = 0;
  let wrong = 0;
  const details = examQuestions.map((q, i) => {
    const user = answers[i];
    const isCorrect = user === q.correctAnswer;
    if (isCorrect) correct++;
    else if (user !== null) wrong++;
    return { correct: isCorrect, userAnswer: user, correctAnswer: q.correctAnswer, q };
  });
  const rawScore = penalty ? Math.max(0, correct - Math.floor(wrong / 3)) : correct;
  const percentage = Math.round((rawScore / examQuestions.length) * 100);
  const grade = Math.round((rawScore / examQuestions.length) * 10) / 10;

  useEffect(() => {
    onFinish({ score: rawScore, total: examQuestions.length, percentage, grade, answers: details });
  }, []);

  return (
    <Card className="rounded-3xl border-glow p-6 md:p-8 shadow-2xl animate-scale-in variant='border-glow'">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          {grade >= 7 ? (
            <CheckCircle2 className="h-6 w-6 text-green-500" />
          ) : (
            <AlertCircle className="h-6 w-6 text-amber-500" />
          )}
          <div>
            <CardTitle className="text-xl font-bold">Examen finalizado</CardTitle>
            <CardDescription>{subject}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-4">
          {[ { label: "Nota", value: grade.toFixed(1) + "/10", color: "text-primary" },
            { label: "Aciertos", value: correct, color: "text-green-600" },
            { label: "Fallos", value: wrong, color: "text-red-600" },
            { label: "Porcentaje", value: percentage + "%", color: "text-amber-600" } ].map((stat, i) => (
            <div key={i} className="rounded-2xl p-5 bg-secondary/40 border border-border/50 text-center">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                {stat.label}
              </p>
              <p className="text-3xl font-bold {stat.color}">{stat.value}</p>
            </div>
          ))}
        </div>
        <div className="space-y-3">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Repaso de respuestas</p>
          {details.map((d, i) => (
            <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-border/50 bg-secondary/40">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold">{String.fromCharCode(65 + i)}</span>
                <p className="text-sm line-clamp-1">{d.q.question}</p>
              </div>
              <div className="flex items-center gap-2">
                {d.correct ? (
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                ) : (
                  <>
                    <AlertCircle className="h-4 w-4 text-red-500" />
                    <span className="text-xs text-muted-foreground">Tu: {d.userAnswer !== null ? String.fromCharCode(65 + d.userAnswer) : "—"}</span>
                  </>
                )}
                <span className="text-xs font-medium text-primary">Correcta: {String.fromCharCode(65 + d.correctAnswer)}</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={() => setPhase("setup")} className="w-full py-3 text-lg">
          <FileText className="h-4 w-4 mr-2" /> Nuevo examen
        </Button>
      </CardFooter>
    </Card>
  );
}
