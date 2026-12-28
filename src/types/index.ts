export interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface TestResult {
  id: string;
  title: string;
  subject: string;
  score: number;
  totalQuestions: number;
  createdAt: string;
}

export interface SubjectStats {
  name: string;
  tests: number;
  averageScore: number;
  failedQuestions: number;
}

export interface Theme {
  mode: "light" | "dark";
  toggle: () => void;
}
