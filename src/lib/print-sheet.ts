/**
 * Genera una hoja de examen imprimible (HTML autocontenido) para guardar como PDF
 * desde el diálogo de impresión del navegador. Todo el contenido dinámico se escapa.
 */

export interface PrintSheetQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface PrintSheetOptions {
  title: string;
  subject: string;
  questions: PrintSheetQuestion[];
  results?: {
    grade: number;
  };
}

export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function letterFor(index: number): string {
  return String.fromCharCode(65 + index);
}

export function buildPrintSheetHtml({
  title,
  subject,
  questions,
  results,
}: PrintSheetOptions): string {
  const safeTitle = escapeHtml(title);
  const safeSubject = escapeHtml(subject);

  const questionBlocks = questions
    .map((q, i) => {
      const options = (Array.isArray(q.options) ? q.options : [])
        .map(
          (opt, j) =>
            `<li><span class="letter">${letterFor(j)}.</span> ${escapeHtml(opt)}</li>`
        )
        .join("");
      return `<div class="question">
        <p class="statement"><span class="num">${i + 1}.</span> ${escapeHtml(q.question)}</p>
        <ol class="options">${options}</ol>
      </div>`;
    })
    .join("\n");

  const answerBlocks = questions
    .map((q, i) => {
      const correct = letterFor(q.correctAnswer);
      const explanation = q.explanation
        ? `<p class="explanation">${escapeHtml(q.explanation)}</p>`
        : "";
      return `<div class="answer">
        <p><span class="num">${i + 1}.</span> Respuesta correcta: <strong>${correct}</strong></p>
        ${explanation}
      </div>`;
    })
    .join("\n");

  const gradeLine =
    results && Number.isFinite(results.grade)
      ? `<p class="grade">Nota obtenida: <strong>${results.grade.toFixed(1)}/10</strong></p>`
      : "";

  const body =
    questions.length > 0
      ? questionBlocks
      : `<p class="empty">No hay preguntas para exportar.</p>`;

  const answerKey =
    questions.length > 0
      ? `<section class="answer-key">
          <h2>Solucionario</h2>
          ${answerBlocks}
        </section>`
      : "";

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<title>${safeTitle}</title>
<style>
  @page { margin: 18mm 16mm; }
  * { box-sizing: border-box; }
  body { font-family: "Segoe UI", Arial, Helvetica, sans-serif; color: #111827; line-height: 1.5; margin: 0; }
  header { border-bottom: 2px solid #111827; padding-bottom: 10px; margin-bottom: 18px; }
  h1 { font-size: 20px; margin: 0 0 4px; }
  .meta { font-size: 12px; color: #4b5563; margin: 0; }
  .student { display: flex; gap: 24px; font-size: 12px; margin: 14px 0 22px; }
  .student span { flex: 1; border-bottom: 1px solid #9ca3af; padding-bottom: 4px; }
  .question { margin-bottom: 16px; page-break-inside: avoid; }
  .statement { font-weight: 600; margin: 0 0 6px; }
  .num { font-weight: 700; color: #4f46e5; }
  .options { list-style: none; margin: 0; padding-left: 18px; font-size: 14px; }
  .options li { margin: 2px 0; }
  .letter { font-weight: 700; color: #374151; }
  .grade { margin-top: 24px; font-size: 14px; }
  .empty { color: #6b7280; font-style: italic; }
  .answer-key { page-break-before: always; }
  h2 { font-size: 16px; border-bottom: 1px solid #d1d5db; padding-bottom: 6px; margin: 0 0 12px; }
  .answer { margin-bottom: 12px; font-size: 13px; page-break-inside: avoid; }
  .answer p { margin: 0 0 3px; }
  .explanation { color: #374151; }
</style>
</head>
<body>
  <header>
    <h1>${safeTitle}</h1>
    <p class="meta">Asignatura: ${safeSubject}</p>
  </header>
  <div class="student">
    <span>Nombre y apellidos:</span>
    <span>Fecha:</span>
  </div>
  ${body}
  ${gradeLine}
  ${answerKey}
</body>
</html>`;
}
