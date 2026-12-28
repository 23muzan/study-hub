import { describe, it, expect } from "vitest";
import { buildPrintSheetHtml, escapeHtml } from "@/lib/print-sheet";

describe("escapeHtml", () => {
  it("escapa los caracteres peligrosos de HTML", () => {
    expect(escapeHtml(`<script>alert("x")</script> & 'y'`)).toBe(
      "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;y&#39;"
    );
  });

  it("trata null y undefined como cadena vacía", () => {
    expect(escapeHtml(null)).toBe("");
    expect(escapeHtml(undefined)).toBe("");
  });
});

describe("buildPrintSheetHtml", () => {
  const questions = [
    {
      question: "¿Cuánto es 2+2?",
      options: ["3", "4", "5"],
      correctAnswer: 1,
      explanation: "Suma básica",
    },
    {
      question: "Capital de Francia",
      options: ["Madrid", "París"],
      correctAnswer: 1,
      explanation: "",
    },
  ];

  it("genera un documento HTML completo con preguntas y solucionario", () => {
    const html = buildPrintSheetHtml({
      title: "Examen de Matemáticas",
      subject: "Matemáticas",
      questions,
      results: { grade: 8.5 },
    });
    expect(html.startsWith("<!doctype html>")).toBe(true);
    expect(html).toContain("<title>Examen de Matemáticas</title>");
    expect(html).toContain("Asignatura: Matemáticas");
    expect(html).toContain("¿Cuánto es 2+2?");
    expect(html).toContain('<span class="letter">B.</span> 4');
    expect(html).toContain("Respuesta correcta: <strong>B</strong>");
    expect(html).toContain("Solucionario");
    expect(html).toContain("8.5/10");
    expect(html).toContain("Suma básica");
  });

  it("escapa contenido malicioso en título, preguntas y opciones", () => {
    const html = buildPrintSheetHtml({
      title: "<img src=x onerror=alert(1)>",
      subject: "<b>XSS</b>",
      questions: [
        {
          question: "<script>alert('q')</script>",
          options: ['<svg onload="x">', "ok"],
          correctAnswer: 0,
          explanation: "<script>alert('e')</script>",
        },
      ],
    });
    expect(html).not.toContain("<script>alert");
    expect(html).not.toContain("<img src=x");
    expect(html).not.toContain("<svg onload");
    expect(html).toContain("&lt;script&gt;alert(&#39;q&#39;)&lt;/script&gt;");
  });

  it("omite la nota si no hay resultados y muestra aviso si no hay preguntas", () => {
    const html = buildPrintSheetHtml({
      title: "Vacío",
      subject: "Nada",
      questions: [],
    });
    expect(html).not.toContain("Nota obtenida");
    expect(html).toContain("No hay preguntas para exportar.");
    expect(html).not.toContain("Solucionario");
  });
});
