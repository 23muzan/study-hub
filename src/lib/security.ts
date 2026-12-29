/**
 * Utilidades de seguridad para StudyHub.
 * Todas las funciones se ejecutan en el servidor (Edge Runtime compatible).
 */

import { z } from "zod";
import { rateLimit, getClientIP } from "@/lib/rate-limit";

export { rateLimit, getClientIP };

/**
 * Esquema de validación para generar un test.
 */
export const GenerateTestSchema = z.object({
  notes: z.string().max(50000).optional().default(""),
  subject: z.string().min(1).max(200).trim(),
  count: z.enum(["5", "10", "15", "20"]).optional().default("10"),
  difficulty: z.enum(["Básico", "Examen", "Nivel Dios"]).optional().default("Examen"),
  penalty: z.boolean().optional().default(false),
  lang: z.enum(["es", "en", "fr"]).optional().default("es"),
  file: z
    .object({
      name: z.string().min(1).max(255),
      mime: z.enum([
        "application/pdf",
        "image/jpeg",
        "image/png",
        "image/webp",
      ]),
      data: z.string().min(1).max(11_500_000, "El archivo supera el límite de 8 MB"),
    })
    .optional()
    .nullable(),
});

export type GenerateTestInput = z.infer<typeof GenerateTestSchema>;

/**
 * Esquema de una pregunta generada por Gemini. Se usa para validar la salida
 * de la IA antes de devolverla al cliente.
 */
export const GeneratedQuestionSchema = z.object({
  question: z.string().trim().min(1).max(2000),
  options: z.array(z.string().trim().min(1).max(1000)).length(4),
  correctAnswer: z.number().int().min(0).max(3),
  explanation: z.string().trim().min(1).max(5000),
});

export const GeneratedQuestionsSchema = z.array(GeneratedQuestionSchema).min(1).max(30);

/**
 * Esquema de validación para generar un resumen ejecutivo.
 */
export const GenerateSummarySchema = z.object({
  subject: z.string().min(1).max(200).trim(),
  notes: z.string().max(50000).optional().default(""),
  lang: z.enum(["es", "en", "fr"]).optional().default("es"),
});

export type GenerateSummaryInput = z.infer<typeof GenerateSummarySchema>;

/**
 * Tipos MIME permitidos para subida de archivos.
 */
export const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

/**
 * Tamaño máximo de archivo en bytes (8 MB).
 */
export const MAX_FILE_SIZE = 8 * 1024 * 1024;

/**
 * Comprueba si un archivo en base64/data URL supera el máximo permitido.
 */
export function exceedsMaxFileSize(base64Data: string): boolean {
  const base64 = base64Data.includes(",") ? base64Data.split(",")[1] : base64Data;
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  const bytes = Math.floor((base64.length * 3) / 4) - padding;
  return bytes > MAX_FILE_SIZE;
}

/**
 * Orígenes permitidos para CORS:
 * - https://study-hub-3kp.pages.dev (dominio exacto del proyecto)
 * - https://*.study-hub-3kp.pages.dev (previews de despliegue)
 * - http://localhost:3000 (desarrollo local)
 */
export const ALLOWED_ORIGINS = [
  "https://study-hub-3kp.pages.dev",
  "https://*.study-hub-3kp.pages.dev",
  "http://localhost:3000",
] as const;

/**
 * Dominio de Cloudflare Pages del proyecto.
 */
export const PAGES_HOSTNAME = "study-hub-3kp.pages.dev";

/**
 * Valida un body de request contra un esquema Zod.
 */
export function validateBody<T extends z.ZodTypeAny>(
  schema: T,
  body: unknown
): { success: true; data: z.infer<T> } | { success: false; error: string } {
  const result = schema.safeParse(body);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join(", ");
    return { success: false, error: `Datos inválidos: ${issues}` };
  }
  return { success: true, data: result.data };
}

/**
 * Verifica que un origen esté permitido para CORS.
 * Acepta https://study-hub-3kp.pages.dev, sus subdominios
 * *.study-hub-3kp.pages.dev y http://localhost:3000.
 */
export function isOriginAllowed(origin: string): boolean {
  if (!origin) return false;
  if (origin === "https://study-hub-3kp.pages.dev" || origin === "http://localhost:3000") {
    return true;
  }
  try {
    const url = new URL(origin);
    if (url.protocol !== "https:" || url.port !== "") return false;
    return (
      url.hostname === PAGES_HOSTNAME || url.hostname.endsWith(`.${PAGES_HOSTNAME}`)
    );
  } catch {
    return false;
  }
}

/**
 * Cabeceras CORS restringidas.
 */
export function corsHeaders(origin: string | null | undefined): Record<string, string> {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
  // Solo se emite Access-Control-Allow-Origin si el origen está permitido.
  if (origin && isOriginAllowed(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

/**
 * Respuesta de error estandarizada (con cabeceras CORS para que el navegador
 * pueda leer el mensaje y mostrar el botón de reintentar).
 */
export function errorResponse(
  message: string,
  status: number = 400,
  origin: string | null = null
): Response {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      ...corsHeaders(origin),
    },
  });
}

/**
 * Detecta errores de cuota o saturación de la API gratuita de Gemini.
 */
export function isQuotaError(err: unknown): boolean {
  const raw = err as { status?: number; message?: string; statusText?: string } | null;
  if (!raw) return false;
  const text = `${raw.status ?? ""} ${raw.statusText ?? ""} ${raw.message ?? ""}`.toLowerCase();
  return (
    raw.status === 429 ||
    text.includes("429") ||
    text.includes("resource_exhausted") ||
    text.includes("quota") ||
    text.includes("rate limit") ||
    text.includes("too many requests")
  );
}
