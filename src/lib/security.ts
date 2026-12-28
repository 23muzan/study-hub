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
  file: z
    .object({
      name: z.string().min(1).max(255),
      mime: z.enum([
        "application/pdf",
        "image/jpeg",
        "image/png",
        "image/webp",
      ]),
      data: z.string().min(1),
    })
    .optional()
    .nullable(),
});

export type GenerateTestInput = z.infer<typeof GenerateTestSchema>;

/**
 * Esquema de validación para generar un resumen ejecutivo.
 */
export const GenerateSummarySchema = z.object({
  subject: z.string().min(1).max(200).trim(),
  notes: z.string().max(50000).optional().default(""),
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
 * Tamaño máximo de archivo en bytes (~10 MB).
 */
export const MAX_FILE_SIZE = 10 * 1024 * 1024;

/**
 * Dominios permitidos para CORS.
 * - https://pages.dev : dominio raíz de Cloudflare Pages
 * - *.study-hub-3kp.pages.dev : previews de despliegue
 * - http://localhost:3000 : desarrollo local
 */
export const ALLOWED_ORIGINS = [
  "https://pages.dev",
  "http://localhost:3000",
] as const;

/**
 * Sufijo permitido para previews de Cloudflare Pages.
 */
export const ALLOWED_PREVIEW_SUFFIX = ".study-hub-3kp.pages.dev";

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
 * Acepta dominios exactos y subdominios de *.study-hub-3kp.pages.dev.
 */
export function isOriginAllowed(origin: string): boolean {
  if (ALLOWED_ORIGINS.includes(origin as (typeof ALLOWED_ORIGINS)[number])) {
    return true;
  }
  return origin.endsWith(ALLOWED_PREVIEW_SUFFIX);
}

/**
 * Cabeceras CORS restringidas.
 */
export function corsHeaders(origin: string | null): Record<string, string> {
  const allowed = origin && isOriginAllowed(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}

/**
 * Respuesta de error estandarizada.
 */
export function errorResponse(message: string, status: number = 400): Response {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
