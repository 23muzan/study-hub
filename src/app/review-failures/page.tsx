"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, Check, RotateCcw } from "lucide-react";
import Link from "next/link";

const failedQuestions = [
  {
    id: "1",
    subject: "Matemáticas",
    question: "¿Cuál es la solución de x² - 5x + 6 = 0?",
    options: ["x = 2 y x = 3", "x = -2 y x = -3", "x = 1 y x = 6", "x = 0"],
    correctAnswer: 0,
    userAnswer: 2,
    explanation: "Factorizando: (x-2)(x-3) = 0, por lo tanto x = 2 o x = 3.",
  },
  {
    id: "2",
    subject: "Historia",
    question: "¿En qué año comenzó la Revolución Francesa?",
    options: ["1789", "1799", "1804", "1815"],
    correctAnswer: 0,
    userAnswer: 1,
    explanation: "La Revolución Francesa comenzó en 1789 con la toma de la Bastilla.",
  },
];

export default function ReviewFailuresPage() {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);

  const q = failedQuestions[currentIndex];

  const nextQuestion = () => {
    setSelected(null);
    setShowAnswer(false);
    setCurrentIndex((prev) => (prev + 1) % failedQuestions.length);
  };

  const isCorrect = selected === q.correctAnswer;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Repaso de fallos</h1>
          <p className="text-muted-foreground">
            Repasa solo las preguntas que fallaste para afianzar el conocimiento.
          </p>
        </div>
        <Button onClick={nextQuestion}>
          <RotateCcw className="mr-2 h-4 w-4" /> Otro repaso
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {failedQuestions.map((item, idx) => (
          <Card
            key={item.id}
            className={`border-l-4 ${
              idx === currentIndex ? "border-primary bg-primary/5" : "border-border"
            }`}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{item.subject}</CardTitle>
                <Badge variant="outline">Fallada</Badge>
              </div>
              <CardDescription className="mt-2 text-sm">{item.question}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {item.options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => setSelected(i)}
                  disabled={idx === currentIndex && showAnswer}
                  className={`w-full text-left p-3 rounded-md border text-sm transition-colors ${
                    selected === i
                      ? isCorrect
                        ? "bg-green-50 border-green-200 text-green-900"
                        : "bg-red-50 border-red-200 text-red-900"
                      : "bg-secondary text-secondary-foreground hover:bg-muted"
                  }`}
                >
                  {String.fromCharCode(65 + i)}. {opt}
                </button>
              ))}
            </CardContent>
            <CardFooter className="pt-3">
              {showAnswer && (
                <div className="flex items-center gap-2">
                  {isCorrect ? (
                    <Check className="h-4 w-4 text-green-500" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-red-500" />
                  )}
                  <span className="text-xs font-medium text-muted-foreground">
                    Correcta: {String.fromCharCode(65 + q.correctAnswer)}
                  </span>
                </div>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>

      <Card className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <CardHeader>
          <CardTitle>Pregunta actual</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">{q.question}</p>
          <div className="space-y-2">
            {q.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => {
                  setSelected(i);
                  setShowAnswer(true);
                }}
                disabled={showAnswer}
                className={`w-full text-left p-3 rounded-md border text-sm transition-colors ${
                  showAnswer
                    ? i === q.correctAnswer
                      ? "bg-green-50 border-green-200 text-green-900"
                      : i === selected
                        ? "bg-red-50 border-red-200 text-red-900"
                        : "bg-secondary text-secondary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-muted"
                }`}
              >
                {String.fromCharCode(65 + i)}. {opt}
              </button>
            ))}
          </div>
          {showAnswer && q.explanation && (
            <div className="p-3 rounded-md bg-blue-50 border border-blue-100">
              <p className="text-sm text-blue-900">{q.explanation}</p>
            </div>
          )}
        </CardContent>
        <CardFooter className="pt-4">
          <Button onClick={nextQuestion} className="w-full">
            Siguiente pregunta fallada
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
