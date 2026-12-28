export const runtime = "edge";

import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { GenerateSummarySchema, corsHeaders, errorResponse, rateLimit, getClientIP } from "@/lib/security";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function OPTIONS(req: Request) {
  const origin = req.headers.get("origin");
  return new Response(null, {
    status: 204,
    headers: corsHeaders(origin),
  });
}

export async function POST(req: Request) {
  try {
    const origin = req.headers.get("origin");
    const ip = getClientIP(req);

    const limit = rateLimit(ip);
    if (!limit.allowed) {
      return errorResponse("Demasiadas peticiones. Intenta de nuevo en un minuto.", 429);
    }

    const body = await req.json();
    const validation = GenerateSummarySchema.safeParse(body);

    if (!validation.success) {
      const issues = validation.error.issues
        .map((i) => `${i.path.join(".")}: ${i.message}`)
        .join(", ");
      return errorResponse(`Datos inválidos: ${issues}`, 400);
    }

    const { subject, notes } = validation.data;

    if (!subject) {
      return errorResponse("Falta la asignatura", 400);
    }
    if (!notes) {
      return errorResponse("Faltan apuntes para resumir", 400);
    }
    if (!process.env.GEMINI_API_KEY) {
      return errorResponse("Falta la clave de API de Gemini", 500);
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
Eres un profesor experto de secundaria/instituto (sistema educativo español). Crea un RESUMEN EJECUTIVO estructurado del tema siguiente.

Asignatura: ${subject}

Apuntes / material:
${notes}

Requisitos:
- Extrae los 5-8 puntos clave más importantes del tema.
- Usa lenguaje claro y directo, apto para repaso rápido antes de un examen.
- Incluye fechas, nombres, fórmulas o conceptos clave si aparecen en el material.
- Devuelve exclusivamente una lista en texto plano, un punto por línea, comenzando cada línea con "- ".
- No añadas texto antes ni después de la lista.
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    return NextResponse.json(
      { summary: text.trim() },
      { headers: corsHeaders(origin) }
    );
  } catch (err) {
    console.error(err);
    return errorResponse("Error generando el resumen con la IA", 500);
  }
}
