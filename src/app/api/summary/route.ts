export const runtime = "edge";

import { NextResponse } from "next/server";
import {
  GenerateSummarySchema,
  corsHeaders,
  errorResponse,
  isOriginAllowed,
  isQuotaError,
  rateLimit,
  getClientIP,
} from "@/lib/security";
import { generateGeminiText } from "@/lib/gemini";
import { getApiUser } from "@/lib/api-auth";

/** Límite del cuerpo de la petición (apuntes de hasta 50 000 caracteres + margen). */
const MAX_REQUEST_BYTES = 512 * 1024;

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
      return errorResponse("La petición es demasiado grande.", 413, origin);
    }

    const ip = getClientIP(req);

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
        "Inicia sesión o crea una cuenta gratuita para generar resúmenes y proteger la cuota de la IA.",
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

    const validation = GenerateSummarySchema.safeParse(body);

    if (!validation.success) {
      const issues = validation.error.issues
        .map((i) => `${i.path.join(".")}: ${i.message}`)
        .join(", ");
      return errorResponse(`Datos inválidos: ${issues}`, 400, origin);
    }

    const { subject, notes } = validation.data;

    if (!subject) {
      return errorResponse("Falta la asignatura", 400, origin);
    }
    if (!notes) {
      return errorResponse("Faltan apuntes para resumir", 400, origin);
    }
    if (!process.env.GEMINI_API_KEY) {
      return errorResponse("Falta la clave de API de Gemini", 500, origin);
    }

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

    let text: string;
    try {
      // gemini-2.5-flash con respaldo automático a gemini-2.5-flash-lite ante 429/503.
      const generated = await generateGeminiText(prompt);
      text = generated.text;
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

    return NextResponse.json(
      { summary: text.trim() },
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
      "No se pudo generar el resumen. Inténtalo de nuevo en unos segundos.",
      500,
      req.headers.get("origin")
    );
  }
}
