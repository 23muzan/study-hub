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

type Lang = "es" | "en" | "fr";

function difficultyInstruction(difficulty: "Básico" | "Examen" | "Nivel Dios", lang: Lang): string {
  if (lang === "en") {
    switch (difficulty) {
      case "Básico":
        return "Direct questions, basic concepts, clear and little ambiguous options.";
      case "Nivel Dios":
        return "Very difficult questions, nuances, complex reasoning, very similar options between each other, expert level.";
      case "Examen":
      default:
        return "Standard exam-level questions, balanced, intermediate reasoning.";
    }
  }
  if (lang === "fr") {
    switch (difficulty) {
      case "Básico":
        return "Questions directes, concepts de base, options claires et peu ambiguës.";
      case "Nivel Dios":
        return "Questions très difficiles, nuances, raisonnement complexe, options très similaires les unes aux autres, niveau expert.";
      case "Examen":
      default:
        return "Questions de niveau d'examen standard, équilibrées, raisonnement intermédiaire.";
    }
  }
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

function generateTestPrompt({
  subject,
  minQ,
  maxQ,
  difficulty,
  penalty,
  lang,
}: {
  subject: string;
  minQ: number;
  maxQ: number;
  difficulty: "Básico" | "Examen" | "Nivel Dios";
  penalty: boolean;
  lang: Lang;
}): string {
  const penaltyLine =
    lang === "en"
      ? penalty
        ? "- Note that an exam-style penalty will apply: every 3 wrong answers subtract 1 correct answer."
        : ""
      : lang === "fr"
        ? penalty
          ? "- Notez qu'une pénalité type examen s'appliquera : toutes les 3 mauvaises réponses retirent 1 bonne réponse."
          : ""
        : penalty
          ? "- Ten en cuenta que se aplicará penalización tipo examen: cada 3 fallos restan 1 acierto."
          : "";

  const header =
    lang === "en"
      ? `You are an expert secondary/high school teacher (Spanish education system). Generate a multiple-choice quiz from the following material.

Subject: ${subject}
Number of questions: between ${minQ} and ${maxQ}.
Difficulty: ${difficultyInstruction(difficulty, lang)}
${penaltyLine}

Generation instructions:
- Create 4-option multiple-choice questions (A, B, C, D).
- Only one option is correct per question.
- For each question, indicate:
  1. the statement,
  2. the 4 options,
  3. the index of the correct answer (0=A, 1=B, 2=C, 3=D),
  4. a detailed explanation of why it is correct and why the others are incorrect.
- Return exclusively a valid JSON array with this schema:
  [
    {
      "question": "string",
      "options": ["option A", "option B", "option C", "option D"],
      "correctAnswer": 0,
      "explanation": "string"
    }
  ]
- Do not add any text before or after the JSON.`
      : lang === "fr"
        ? `Vous êtes un professeur expert de secondaire/collège (système éducatif espagnol). Générez un questionnaire à choix multiples à partir du matériel suivant.

Matière: ${subject}
Nombre de questions: entre ${minQ} et ${maxQ}.
Niveau: ${difficultyInstruction(difficulty, lang)}
${penaltyLine}

Instructions de génération:
- Créez des questions à choix multiples de 4 options (A, B, C, D).
- Une seule option est correcte par question.
- Pour chaque question, indiquez:
  1. l'énoncé,
  2. les 4 options,
  3. l'index de la réponse correcte (0=A, 1=B, 2=C, 3=D),
  4. une explication détaillée de pourquoi elle est correcte et pourquoi les autres sont incorrectes.
- Retournez exclusivement un tableau JSON valide avec ce schéma:
  [
    {
      "question": "string",
      "options": ["option A", "option B", "option C", "option D"],
      "correctAnswer": 0,
      "explanation": "string"
    }
  ]
- N'ajoutez aucun texte avant ou après le JSON.`
        : `Eres un profesor experto de secundaria/instituto (sistema educativo español). Genera un cuestionario tipo test a partir del material siguiente.

Asignatura: ${subject}
Cantidad de preguntas: entre ${minQ} y ${maxQ}.
Dificultad: ${difficultyInstruction(difficulty, lang)}
${penaltyLine}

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
- No añadas texto antes ni después del JSON.`;

  return header;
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

    const { notes, subject, count, difficulty, penalty, file, lang } = validation.data;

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

    const prompt = generateTestPrompt({
      subject,
      minQ,
      maxQ,
      difficulty,
      penalty,
      lang: (lang ?? "es") as Lang,
    });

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
