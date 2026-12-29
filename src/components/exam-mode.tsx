"use client";

import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import { Play, Timer, CheckCircle2, AlertCircle, FileText, Film } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { computeExamResults, type ExamQuestionLike } from "@/lib/exam";
import { t, type Lang } from "@/lib/i18n";

export type Difficulty = "Básico" | "Examen" | "Nivel Dios";

export type ExamQuestion = ExamQuestionLike;

export interface ExamFinishPayload {
  score: number;
  total: number;
  percentage: number;
  grade: number;
  answers: Array<{ correct: boolean; userAnswer: number | null; correctAnswer: number }>;
  /** IDs de las preguntas que realmente formaron parte del examen. */
  questionIds: string[];
}

interface ExamModeProps {
  lang: Lang;
  questions: ExamQuestion[];
  subject: string;
  onFinish: (result: ExamFinishPayload) => void;
  onToast?: (title: string, description: string, variant?: "default" | "destructive" | "success" | "info") => void;
  /** Si es true, arranca directamente el examen con TODAS las preguntas recibidas. */
  autoStart?: boolean;
}

const QUESTION_COUNTS = [5, 10, 15, 20];

function secondsPerQuestionFor(difficulty: Difficulty): number {
  if (difficulty === "Básico") return 60;
  if (difficulty === "Examen") return 45;
  return 30;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

export function ExamMode({ lang, questions, subject, onFinish, autoStart = false }: ExamModeProps) {
  const availableCounts = useMemo(() => {
    const counts = QUESTION_COUNTS.filter((c) => c <= questions.length);
    return counts.length > 0 ? counts : [questions.length];
  }, [questions.length]);
  const [count, setCount] = useState<number>(() => {
    if (autoStart) return questions.length;
    if (questions.length >= 10) return 10;
    return QUESTION_COUNTS.filter((c) => c <= questions.length).pop() ?? questions.length;
  });
  const [difficulty, setDifficulty] = useState<Difficulty>("Examen");
  const [penalty, setPenalty] = useState(false);
  const [phase, setPhase] = useState<"setup" | "exam" | "results">(autoStart ? "exam" : "setup");
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() =>
    Array(autoStart ? questions.length : 0).fill(null)
  );
  const [timeLeft, setTimeLeft] = useState<number>(() => (autoStart ? questions.length * 45 : 0));
  const [timerRunning, setTimerRunning] = useState(autoStart);
  const reportedRef = useRef(false);

  const examQuestions = useMemo(
    () => (autoStart ? questions : questions.slice(0, count)),
    [autoStart, questions, count]
  );
  const totalSeconds = examQuestions.length * secondsPerQuestionFor(difficulty);

  const finishExam = useCallback(() => {
    setTimerRunning(false);
    setPhase((p) => (p === "exam" ? "results" : p));
  }, []);

  useEffect(() => {
    if (phase !== "exam" || !timerRunning) return;
    const id = setInterval(() => {
      setTimeLeft((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [phase, timerRunning]);

  useEffect(() => {
    if (phase === "exam" && timerRunning && timeLeft <= 0) {
      finishExam();
    }
  }, [phase, timerRunning, timeLeft, finishExam]);

  const result = useMemo(
    () => computeExamResults(examQuestions, answers, penalty),
    [examQuestions, answers, penalty]
  );

  useEffect(() => {
    if (phase === "results" && !reportedRef.current) {
      reportedRef.current = true;
      onFinish({
        score: result.rawScore,
        total: result.total,
        percentage: result.percentage,
        grade: result.grade,
        answers: result.details.map(({ correct, userAnswer, correctAnswer }) => ({
          correct,
          userAnswer,
          correctAnswer,
        })),
        questionIds: result.details.map((d) => d.q.id),
      });
    }
  }, [phase, result, onFinish]);

  const startExam = () => {
    reportedRef.current = false;
    setCurrent(0);
    setAnswers(Array(examQuestions.length).fill(null));
    setTimeLeft(totalSeconds);
    setTimerRunning(true);
    setPhase("exam");
  };

  const handleAnswer = useCallback(
    (idx: number, ans: number) => {
      setAnswers((prev) => {
        if (prev[idx] !== null && prev[idx] !== undefined) return prev;
        const next = [...prev];
        next[idx] = ans;
        return next;
      });
      setCurrent((c) =>
        c === idx && c < examQuestions.length - 1 ? c + 1 : c
      );
    },
    [examQuestions.length]
  );

  useEffect(() => {
    if (phase !== "exam") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (isEditableTarget(e.target)) return;
      if (!["1", "2", "3", "4"].includes(e.key)) return;
      const question = examQuestions[current];
      if (!question) return;
      const optionIdx = Number(e.key) - 1;
      if (optionIdx >= question.options.length) return;
      if (answers[current] !== null && answers[current] !== undefined) return;
      e.preventDefault();
      handleAnswer(current, optionIdx);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, current, answers, examQuestions, handleAnswer]);

  const q = examQuestions[current];
  const progress = examQuestions.length ? ((current + 1) / examQuestions.length) * 100 : 0;
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;

  if (phase === "setup") {
    return (
      <Card className="rounded-3xl border-glow p-6 md:p-8 shadow-2xl">
        <CardHeader>
          <div className="flex items-center gap-2 mb-3">
            <Film className="h-5 w-5 text-primary" />
            <CardTitle className="text-xl font-bold font-heading">
              {t(lang, "examTitulo")}
            </CardTitle>
          </div>
          <CardDescription className="font-body">
            {t(lang, "examDesc")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 md:grid-cols-12">
            <div className="md:col-span-4 lg:col-span-3 space-y-3">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider font-body">
                {t(lang, "examPreguntas")}
              </label>
              <div className="flex items-center justify-between">
                {availableCounts.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCount(c)}
                    aria-pressed={count === c}
                    className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold font-body transition-all",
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
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider font-body">
                {t(lang, "examRitmo")}
              </label>
              <div className="space-y-2">
                {["Básico", "Examen", "Nivel Dios"].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDifficulty(d as Difficulty)}
                    aria-pressed={difficulty === d}
                    className={cn(
                      "w-full text-left rounded-xl px-3 py-2 text-sm font-medium font-body transition-all border",
                      difficulty === d
                        ? "bg-primary text-primary-foreground border-primary shadow-md"
                        : "bg-secondary text-secondary-foreground border-border hover:bg-muted",
                    )}
                  >
                    {d} <span className="opacity-75">· {secondsPerQuestionFor(d as Difficulty)} s/pregunta</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="md:col-span-4 lg:col-span-3 space-y-3">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider font-body">
                {t(lang, "examReglas")}
              </label>
              <div className="flex items-center gap-3 p-4 rounded-xl border border-input bg-secondary/40">
                <input
                  type="checkbox"
                  checked={penalty}
                  onChange={() => setPenalty(!penalty)}
                  className="rounded border-primary text-primary focus:ring-primary"
                />
                <span className="text-sm font-body">
                  {t(lang, "examPenalizacion")}
                </span>
              </div>
              <p className="text-xs text-muted-foreground font-body">
                {t(lang, "examNota")}
              </p>
            </div>
          </div>
          <div className="bg-card/50 rounded-2xl p-4 border border-border/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium font-body">
                {examQuestions.length} {t(lang, "examPreguntas")}
              </span>
              <span className="text-sm font-mono text-muted-foreground">
                {totalSeconds} {t(lang, "examTiempoRestante")}
              </span>
            </div>
            <Progress value={100} className="h-2" />
          </div>
        </CardContent>
        <CardFooter>
          <Button type="button" onClick={startExam} className="w-full py-3 text-lg variant-glow font-body">
            <Play className="h-4 w-4 mr-2" /> {t(lang, "examBtnIniciar")}
          </Button>
        </CardFooter>
      </Card>
    );
  }

  if (phase === "exam") {
    if (!q) return null;
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <Timer className="h-5 w-5 text-muted-foreground" />
            <span className="font-mono font-bold text-lg">
              {mins.toString().padStart(2, "0")}:{secs.toString().padStart(2, "0")}
            </span>
            {timeLeft <= 30 && <span className="text-destructive font-bold animate-pulse">{timeLeft <= 10 ? "⚡" : ""}</span>}
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={penalty ? "warning" : "secondary"} className="text-xs font-bold font-body">
              {penalty ? t(lang, "examPenalizacion").split(" (")[0] : "Sin penalización"}
            </Badge>
            <Button variant="outline" size="sm" onClick={finishExam}>
              {t(lang, "examTerminar")}
            </Button>
          </div>
        </div>
        <Progress value={progress} className="h-2.5" />
        <div className="flex items-center justify-between text-xs text-muted-foreground font-body">
          <span>
            {t(lang, "examPregunta")} {current + 1} de {examQuestions.length}
          </span>
          <span className="hidden sm:inline">{t(lang, "examAtajos")}</span>
        </div>

        <Card className="rounded-3xl border-glow p-6 md:p-8 shadow-2xl min-h-[420px]">
          <CardHeader>
            <CardTitle className="text-lg font-bold font-heading">{q.question}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {q.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => handleAnswer(current, i)}
                disabled={answers[current] !== null && answers[current] !== undefined}
                className={cn(
                  "w-full text-left p-4 rounded-xl border text-sm font-medium font-body transition-all flex items-start gap-3",
                  answers[current] !== null && answers[current] !== undefined
                    ? answers[current] === i
                      ? answers[current] === q.correctAnswer
                        ? "bg-green-50 border-green-200 text-green-900"
                        : "bg-red-50 border-red-200 text-red-900"
                      : "bg-secondary text-secondary-foreground border-border"
                    : "bg-background border-input hover:bg-muted",
                )}
              >
                <span className="font-mono font-bold w-6 text-muted-foreground">
                  {String.fromCharCode(65 + i)}
                </span>
                <span className="flex-1">{opt}</span>
                <kbd className="hidden sm:inline-flex items-center justify-center rounded border border-border bg-secondary px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">
                  {i + 1}
                </kbd>
              </button>
            ))}
          </CardContent>
          <CardFooter className="pt-4">
            <Button
              onClick={() => {
                if (current < examQuestions.length - 1) setCurrent(current + 1);
                else finishExam();
              }}
              className="w-full py-3 text-lg font-body"
            >
              {current < examQuestions.length - 1 ? t(lang, "examSiguiente") : t(lang, "examFinalizar")}
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  // Results
  const { correct, wrong, percentage, grade, details } = result;

  return (
    <Card className="rounded-3xl border-glow p-6 md:p-8 shadow-2xl animate-scale-in">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          {grade >= 7 ? (
            <CheckCircle2 className="h-6 w-6 text-green-500" />
          ) : (
            <AlertCircle className="h-6 w-6 text-amber-500" />
          )}
          <div>
            <CardTitle className="text-xl font-bold font-heading">
              {t(lang, "examExamenFinalizado")}
            </CardTitle>
            <CardDescription className="font-body">{subject}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-4">
          {[
            { label: t(lang, "examTitulo"), value: grade.toFixed(1) + "/10", color: "text-primary" },
            { label: t(lang, "examPreguntas"), value: correct, color: "text-green-600" },
            { label: "Fallos", value: wrong, color: "text-red-600" },
            { label: "Porcentaje", value: percentage + "%", color: "text-amber-600" },
          ].map((stat, i) => (
            <div key={i} className="rounded-2xl p-5 bg-secondary/40 border border-border/50 text-center">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 font-body">
                {stat.label}
              </p>
              <p className={cn("text-3xl font-bold font-heading", stat.color)}>{stat.value}</p>
            </div>
          ))}
        </div>
        <div className="space-y-3">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider font-body">
            {t(lang, "examRepasoRespuestas")}
          </p>
          {details.map((d, i) => (
            <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-border/50 bg-secondary/40">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold">{i + 1}</span>
                <p className="text-sm line-clamp-1 font-body">{d.q.question}</p>
              </div>
              <div className="flex items-center gap-2">
                {d.correct ? (
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                ) : (
                  <>
                    <AlertCircle className="h-4 w-4 text-red-500" />
                    <span className="text-xs text-muted-foreground font-body">
                      {t(lang, "examTu")} {d.userAnswer !== null ? String.fromCharCode(65 + d.userAnswer) : "—"}
                    </span>
                  </>
                )}
                <span className="text-xs font-medium text-primary font-body">
                  {t(lang, "examCorrecta")} {String.fromCharCode(65 + d.correctAnswer)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter>
        {autoStart ? (
          <Button onClick={startExam} className="w-full py-3 text-lg font-body">
            <FileText className="h-4 w-4 mr-2" /> {t(lang, "examRepetirMiniTest")}
          </Button>
        ) : (
          <Button onClick={() => { setCurrent(0); setPhase("setup"); }} className="w-full py-3 text-lg font-body">
            <FileText className="h-4 w-4 mr-2" /> {t(lang, "reviewTitulo")}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
