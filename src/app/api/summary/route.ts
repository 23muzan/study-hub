export const runtime = "edge";

import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

type SummaryBody = {
  subject: string;
  notes?: string;
};

export async function POST(req: Request) {
  try {
    const body: SummaryBody = await req.json();

    if (!body.subject) {
      return NextResponse.json({ error: "Falta la asignatura" }, { status: 400 });
    }
    if (!body.notes) {
      return NextResponse.json(
        { error: "Faltan apuntes para resumir" },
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
Eres un profesor experto de secundaria/instituto (sistema educativo español). Crea un RESUMEN EJECUTIVO estructurado del tema siguiente.

Asignatura: ${body.subject}

Apuntes / material:
${body.notes}

Requisitos:
- Extrae los 5-8 puntos clave más importantes del tema.
- Usa lenguaje claro y directo, apto para repaso rápido antes de un examen.
- Incluye fechas, nombres, fórmulas o conceptos clave si aparecen en el material.
- Devuelve exclusivamente una lista en texto plano, un punto por línea, comenzando cada línea con "- ".
- No añadas texto antes ni después de la lista.
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    return NextResponse.json({ summary: text.trim() });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Error generando el resumen con la IA" },
      { status: 500 },
    );
  }
}
