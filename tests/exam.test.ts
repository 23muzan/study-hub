import { describe, it, expect } from "vitest";
import { computeExamResults, type ExamQuestionLike } from "@/lib/exam";

const questions: ExamQuestionLike[] = [
  { id: "q1", question: "P1", options: ["a", "b", "c", "d"], correctAnswer: 0, explanation: "e1" },
  { id: "q2", question: "P2", options: ["a", "b", "c", "d"], correctAnswer: 2, explanation: "e2" },
  { id: "q3", question: "P3", options: ["a", "b", "c", "d"], correctAnswer: 1, explanation: "e3" },
  { id: "q4", question: "P4", options: ["a", "b", "c", "d"], correctAnswer: 3, explanation: "e4" },
];

describe("computeExamResults", () => {
  it("cuenta aciertos, fallos y en blanco sin penalización", () => {
    const res = computeExamResults(questions, [0, 1, null, 3], false);
    expect(res.correct).toBe(2);
    expect(res.wrong).toBe(1);
    expect(res.unanswered).toBe(1);
    expect(res.rawScore).toBe(2);
    expect(res.total).toBe(4);
    expect(res.percentage).toBe(50);
    expect(res.grade).toBe(5);
    expect(res.details.map((d) => d.correct)).toEqual([true, false, false, true]);
    expect(res.details[2].userAnswer).toBeNull();
    expect(res.details[0].q.id).toBe("q1");
  });

  it("trata respuestas undefined como en blanco (no como fallo)", () => {
    const res = computeExamResults(questions, [0, undefined, undefined, undefined], false);
    expect(res.correct).toBe(1);
    expect(res.wrong).toBe(0);
    expect(res.unanswered).toBe(3);
    expect(res.grade).toBe(2.5);
  });

  it("aplica la penalización: cada 3 fallos restan 1 acierto", () => {
    const five: ExamQuestionLike[] = Array.from({ length: 5 }, (_, i) => ({
      id: `q${i}`,
      question: `P${i}`,
      options: ["a", "b", "c", "d"],
      correctAnswer: 0,
      explanation: "",
    }));
    // 2 aciertos y 3 fallos -> 2 - floor(3/3) = 1
    const res = computeExamResults(five, [0, 0, 1, 1, 1], true);
    expect(res.correct).toBe(2);
    expect(res.wrong).toBe(3);
    expect(res.rawScore).toBe(1);
    expect(res.percentage).toBe(20);
    expect(res.grade).toBe(2);
  });

  it("con 2 fallos la penalización no resta nada", () => {
    const five: ExamQuestionLike[] = Array.from({ length: 5 }, (_, i) => ({
      id: `q${i}`,
      question: `P${i}`,
      options: ["a", "b", "c", "d"],
      correctAnswer: 0,
      explanation: "",
    }));
    const res = computeExamResults(five, [0, 0, 0, 1, 1], true);
    expect(res.rawScore).toBe(3);
    expect(res.grade).toBe(6);
  });

  it("la nota penalizada nunca baja de 0", () => {
    const six: ExamQuestionLike[] = Array.from({ length: 6 }, (_, i) => ({
      id: `q${i}`,
      question: `P${i}`,
      options: ["a", "b", "c", "d"],
      correctAnswer: 0,
      explanation: "",
    }));
    const res = computeExamResults(six, [1, 1, 1, 1, 1, 1], true);
    expect(res.rawScore).toBe(0);
    expect(res.grade).toBe(0);
    expect(res.percentage).toBe(0);
  });

  it("redondea porcentaje y nota a un decimal", () => {
    const three = questions.slice(0, 3);
    expect(computeExamResults(three, [0, null, null], false)).toMatchObject({
      percentage: 33,
      grade: 3.3,
    });
    expect(computeExamResults(three, [0, 2, null], false)).toMatchObject({
      percentage: 67,
      grade: 6.7,
    });
    expect(computeExamResults(three, [0, 2, 1], false)).toMatchObject({
      percentage: 100,
      grade: 10,
    });
  });

  it("no produce NaN si no hay preguntas", () => {
    const res = computeExamResults([], [], false);
    expect(res.total).toBe(0);
    expect(res.grade).toBe(0);
    expect(res.percentage).toBe(0);
    expect(res.details).toEqual([]);
  });
});
