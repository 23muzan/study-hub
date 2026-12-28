export const runtime = "edge";

import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

type FileInput = {
  name: string;
  mime: string;
  data: string; // data URL o base64
};

type GenerateBody = {
  notes?: string;
  subject: string;
  count?: number;
  difficulty?: "Básico" | "Examen" | "Nivel Dios";
  penalty?: boolean;
  file?: FileInput;
};

function countToRange(count: number): [number, number] {
  if (count <= 5) return [5, 5];
  if (count <= 10) return [6, 10];
  if (count <= 15) return [11, 15];
  return [16, 20];
}

function difficultyInstruction(difficulty: GenerateBody["difficulty"]): string {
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

function extractTextFromDataUrl(dataUrl: string): string {
  // Se envía el data URL tal cual; Gemini lo interpreta vía inlineData.
  return dataUrl;
}

export async function POST(req: Request) {
  try {
    const body: GenerateBody = await req.json();

    if (!body.subject) {
      return NextResponse.json({ error: "Falta la asignatura" }, { status: 400 });
    }
    if (!body.notes && !body.file) {
      return NextResponse.json(
        { error: "Faltan apuntes o archivo (PDF/imagen)" },
        { status: 400 },
      );
    }
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Falta la clave de API de Gemini (GEMINI_API_KEY)" },
        { status: 500 },
      );
    }

    const [minQ, maxQ] = countToRange(body.count || 10);
    const diff = difficultyInstruction(body.difficulty);

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

    const prompt = `
Eres un profesor experto de secundaria/instituto (sistema educativo español). Genera un cuestionario tipo test a partir del material siguiente.

Asignatura: ${body.subject}
Cantidad de preguntas: entre ${minQ} y ${maxQ}.
Dificultad: ${diff}
${body.penalty ? "- Ten en cuenta que se aplicará penalización tipo examen: cada 3 fallos restan 1 acierto." : ""}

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

    // Si hay archivo adjunto (PDF o imagen), usamos inlineData base64 nativo de Gemini (Edge-compatible)
    if (body.file) {
      const mime = body.file.mime;
      // Extraer base64 sin el prefijo data:...
      const base64 = body.file.data.includes(",")
        ? body.file.data.split(",")[1]
        : body.file.data;
      parts.push({ inlineData: { mimeType: mime, data: base64 } });
    }

    // Texto de notas si lo hay
    if (body.notes) {
      parts.push({ text: `Apuntes / texto:\n${body.notes}\n\n` });
    }

    parts.push({ text: prompt });

    const result = await model.generateContent(parts);
    const text = result.response.text();

    const jsonMatch = text.match(/\[[\s\S]*\]/);
    const jsonText = jsonMatch ? jsonMatch[0] : text;
    const questions = JSON.parse(jsonText);

    return NextResponse.json({ questions, count: questions.length });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Error generando el test con la IA" },
      { status: 500 },
    );
  }
}
