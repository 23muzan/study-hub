export const runtime = "edge";

import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: Request) {
  try {
    const { notes, subject } = await req.json();

    if (!notes || !subject) {
      return NextResponse.json(
        { error: "Faltan apuntes o asignatura" },
        { status: 400 },
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Falta la clave de API de Gemini (GEMINI_API_KEY)" },
        { status: 500 },
      );
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
Eres un profesor experto de secundaria/instituto. Genera un cuestionario tipo test a partir de los apuntes siguientes.

Asignatura: ${subject}

Apuntes:
${notes}

Requisitos:
- Crea entre 5 y 10 preguntas tipo test de 4 opciones (A, B, C, D).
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

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    // Extraer el array JSON de la respuesta (por si viene envuelto en bloques de código)
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    const jsonText = jsonMatch ? jsonMatch[0] : text;

    const questions = JSON.parse(jsonText);

    return NextResponse.json({ questions });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Error generando el test con la IA" },
      { status: 500 },
    );
  }
}
