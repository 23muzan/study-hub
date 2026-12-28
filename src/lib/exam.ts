/**
 * Lógica pura de corrección de exámenes tipo test.
 * Separada de los componentes React para poder probarla con tests unitarios.
 */

export interface ExamQuestionLike {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface ExamDetail<T extends ExamQuestionLike = ExamQuestionLike> {
  correct: boolean;
  userAnswer: number | null;
  correctAnswer: number;
  q: T;
}

export interface ExamComputation<T extends ExamQuestionLike = ExamQuestionLike> {
  correct: number;
  wrong: number;
  unanswered: number;
  rawScore: number;
  total: number;
  percentage: number;
  grade: number;
  details: Array<ExamDetail<T>>;
}

export function computeExamResults<T extends ExamQuestionLike>(
  questions: T[],
  answers: Array<number | null | undefined>,
  penalty: boolean
): ExamComputation<T> {
  let correct = 0;
  let wrong = 0;

  const details: Array<ExamDetail<T>> = questions.map((q, i) => {
    const raw = answers[i];
    const userAnswer = raw === null || raw === undefined ? null : raw;
    const isCorrect = userAnswer !== null && userAnswer === q.correctAnswer;
    if (isCorrect) correct++;
    else if (userAnswer !== null) wrong++;
    return { correct: isCorrect, userAnswer, correctAnswer: q.correctAnswer, q };
  });

  const total = questions.length;
  const unanswered = Math.max(0, total - correct - wrong);
  const rawScore = penalty ? Math.max(0, correct - Math.floor(wrong / 3)) : correct;
  const divisor = total > 0 ? total : 1;
  const percentage = Math.round((rawScore / divisor) * 100);
  // Nota sobre 10 con un decimal: (rawScore / total) * 10 redondeado a 0,1.
  const grade = Math.round((rawScore / divisor) * 100) / 10;

  return { correct, wrong, unanswered, rawScore, total, percentage, grade, details };
}
