export const runtime = "edge";

import { NextResponse } from "next/server";
import {
  GenerateTestSchema,
  GeneratedQuestionsSchema,
  corsHeaders,
  errorResponse,
  exceedsMaxFileSize,
  isOriginAllowed,
  isQuotaError,
  rateLimit,
  getClientIP,
} from "@/lib/security";
import { generateGeminiText } from "@/lib/gemini";
import { getApiUser } from "@/lib/api-auth";

/** Límite del cuerpo completo (archivo de 8 MB en base64 + apuntes + margen). */
const MAX_REQUEST_BYTES = 12 * 1024 * 1024;

function difficultyInstruction(difficulty: "Básico" | "Examen" | "Nivel Dios"): string {
  switch (difficulty) {
    case "Básico":
      return "Preguntas directas, conceptos básicos, opciones claras y poco ambiguas.";
    case "Nivel Dios":
      return "Preguntas muy difíciles, matices, razonamiento complejo, opciones muy similares entre sí, nivel experto.";
    case "Examen":
    default:
      return "Preguntas de nivel estándar de examen, equilibradas, razonamiento intermedio.";
  }
}

export async function OPTIONS(req: Request) {
  const origin = req.headers.get("origin");
  if (origin && !isOriginAllowed(origin)) {
    return new Response(null, { status: 403, headers: { Vary: "Origin" } });
  }
  return new Response(null, {
    status: 204,
    headers: corsHeaders(origin),
  });
}

export async function POST(req: Request) {
  try {
    const origin = req.headers.get("origin");
    if (origin && !isOriginAllowed(origin)) {
      return errorResponse("Origen no permitido", 403, origin);
    }

    const contentLength = Number(req.headers.get("content-length") ?? "0");
    if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) {
      return errorResponse(
        "La petición es demasiado grande. El archivo no puede superar los 8 MB.",
        413,
        origin
      );
    }

    const ip = getClientIP(req);

    // Rate limiting
    const limit = rateLimit(ip);
    if (!limit.allowed) {
      return errorResponse(
        "La IA gratuita está recibiendo muchas peticiones ahora mismo. Espera unos segundos y pulsa Reintentar.",
        429,
        origin
      );
    }

    // Protección de cuota: solo usuarios con sesión iniciada pueden consumir Gemini.
    const user = await getApiUser();
    if (!user) {
      return errorResponse(
        "Inicia sesión o crea una cuenta gratuita para generar tests y proteger la cuota de la IA.",
        401,
        origin
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return errorResponse("El cuerpo de la petición no es un JSON válido.", 400, origin);
    }

    const validation = GenerateTestSchema.safeParse(body);

    if (!validation.success) {
      const issues = validation.error.issues
        .map((i) => `${i.path.join(".")}: ${i.message}`)
        .join(", ");
      return errorResponse(`Datos inválidos: ${issues}`, 400, origin);
    }

    const { notes, subject, count, difficulty, penalty, file } = validation.data;

    if (!subject) {
      return errorResponse("Falta la asignatura", 400, origin);
    }
    if (!notes && !file) {
      return errorResponse("Faltan apuntes o archivo (PDF/imagen)", 400, origin);
    }
    if (file && exceedsMaxFileSize(file.data)) {
      return errorResponse(
        "El archivo supera el límite de 8 MB. Prueba con un archivo más pequeño.",
        413,
        origin
      );
    }
    if (!process.env.GEMINI_API_KEY) {
      return errorResponse("Falta la clave de API de Gemini", 500, origin);
    }

    const [minQ, maxQ] = (() => {
      const c = Number(count);
      if (c <= 5) return [5, 5];
      if (c <= 10) return [6, 10];
      if (c <= 15) return [11, 15];
      return [16, 20];
    })();

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

    const prompt = `
Eres un profesor experto de secundaria/instituto (sistema educativo español). Genera un cuestionario tipo test a partir del material siguiente.

Asignatura: ${subject}
Cantidad de preguntas: entre ${minQ} y ${maxQ}.
Dificultad: ${difficultyInstruction(difficulty)}
${penalty ? "- Ten en cuenta que se aplicará penalización tipo examen: cada 3 fallos restan 1 acierto." : ""}

Instrucciones de generación:
- Crea preguntas tipo test de 4 opciones (A, B, C, D).
- Solo una opción es correcta por pregunta.
- Para cada pregunta indica:
  1. el enunciado,
  2. las 4 opciones,
  3. el índice de la respuesta correcta (0=A, 1=B, 2=C, 3=D),
  4. una explicación detallada de por qué es correcta y por qué las demás son incorrectas.
- Devuelve exclusivamente un array JSON válido con este esquema:
  [
    {
      "question": "string",
      "options": ["opción A", "opción B", "opción C", "opción D"],
      "correctAnswer": 0,
      "explanation": "string"
    }
  ]
- No añadas texto antes ni después del JSON.
`;

    // Archivo adjunto vía inlineData base64 nativo de Gemini (Edge-compatible)
    if (file) {
      const base64 = file.data.includes(",")
        ? file.data.split(",")[1]
        : file.data;
      parts.push({ inlineData: { mimeType: file.mime, data: base64 } });
    }

    if (notes) {
      parts.push({ text: `Apuntes / texto:\n${notes}\n\n` });
    }

    parts.push({ text: prompt });

    let text: string;
    let usedModel: string;
    try {
      // gemini-2.5-flash con respaldo automático a gemini-2.5-flash-lite ante 429/503.
      const generated = await generateGeminiText(parts);
      text = generated.text;
      usedModel = generated.model;
    } catch (aiErr) {
      if (isQuotaError(aiErr)) {
        return errorResponse(
          "La IA gratuita está saturada en este momento. Espera unos segundos y pulsa Reintentar.",
          429,
          origin
        );
      }
      throw aiErr;
    }

    const jsonMatch = text.match(/\[[\s\S]*\]/);
    const jsonText = jsonMatch ? jsonMatch[0] : text;
    let questions: unknown;
    try {
      questions = JSON.parse(jsonText);
    } catch {
      return errorResponse(
        "La IA devolvió una respuesta inesperada. Pulsa Reintentar para volver a intentarlo.",
        502,
        origin
      );
    }

    // Valida la forma de las preguntas para que la UI nunca reciba datos rotos.
    const parsedQuestions = GeneratedQuestionsSchema.safeParse(questions);
    if (!parsedQuestions.success) {
      return errorResponse(
        "La IA devolvió un formato de preguntas inesperado. Pulsa Reintentar para volver a intentarlo.",
        502,
        origin
      );
    }

    return NextResponse.json(
      {
        questions: parsedQuestions.data,
        count: parsedQuestions.data.length,
        model: usedModel,
      },
      { headers: corsHeaders(origin) }
    );
  } catch (err) {
    console.error(err);
    if (isQuotaError(err)) {
      return errorResponse(
        "La IA gratuita está saturada en este momento. Espera unos segundos y pulsa Reintentar.",
        429,
        req.headers.get("origin")
      );
    }
    return errorResponse(
      "No se pudo generar el test. Inténtalo de nuevo en unos segundos.",
      500,
      req.headers.get("origin")
    );
  }
}
