import { GoogleGenerativeAI, type Part } from "@google/generative-ai";

/**
 * Modelos de Gemini para StudyHub (coste 0 €, capa gratuita).
 * - Principal: gemini-2.5-flash (multimodal: texto, PDF e imágenes).
 * - Respaldo automático: gemini-2.5-flash-lite si el principal devuelve 429 o 503.
 */
export const GEMINI_PRIMARY_MODEL = "gemini-2.5-flash";
export const GEMINI_FALLBACK_MODEL = "gemini-2.5-flash-lite";
export const GEMINI_TIMEOUT_MS = 60_000;

export type GeminiInput = string | Array<string | Part>;

/** Abstracción mínima para poder probar el respaldo sin llamar a la red. */
export type GeminiRunner = (
  model: string,
  input: GeminiInput
) => Promise<{ text: string }>;

function getErrorStatus(err: unknown): number | undefined {
  if (!err || typeof err !== "object") return undefined;
  const e = err as { status?: unknown; statusCode?: unknown; message?: unknown };
  if (typeof e.status === "number") return e.status;
  if (typeof e.statusCode === "number") return e.statusCode;
  if (typeof e.message === "string") {
    const match = e.message.match(/\b(429|503)\b/);
    if (match) return Number(match[1]);
  }
  return undefined;
}

/**
 * Devuelve true si el error del modelo principal justifica probar el respaldo:
 * 429 (cuota/rate limit) o 503 (servicio no disponible/saturado).
 */
export function shouldUseGeminiFallback(err: unknown): boolean {
  const status = getErrorStatus(err);
  if (status === 429 || status === 503) return true;
  const message = (err instanceof Error ? err.message : String(err ?? "")).toLowerCase();
  return (
    message.includes("429") ||
    message.includes("503") ||
    message.includes("resource_exhausted") ||
    message.includes("quota") ||
    message.includes("overloaded") ||
    message.includes("service unavailable") ||
    message.includes("high demand")
  );
}

const defaultRunner: GeminiRunner = async (model, input) => {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
  const generativeModel = genAI.getGenerativeModel({ model });
  const result = await generativeModel.generateContent(input, {
    timeout: GEMINI_TIMEOUT_MS,
  });
  return { text: result.response.text() };
};

/**
 * Ejecuta la generación con gemini-2.5-flash y, si falla por 429/503,
 * reintenta automáticamente una sola vez con gemini-2.5-flash-lite.
 */
export async function generateGeminiText(
  input: GeminiInput,
  options: { runner?: GeminiRunner } = {}
): Promise<{ text: string; model: string }> {
  const runner = options.runner ?? defaultRunner;

  try {
    const result = await runner(GEMINI_PRIMARY_MODEL, input);
    return { text: result.text, model: GEMINI_PRIMARY_MODEL };
  } catch (err) {
    if (!shouldUseGeminiFallback(err)) throw err;

    console.warn(
      `[gemini] ${GEMINI_PRIMARY_MODEL} falló (${getErrorStatus(err) ?? "sin estado"}); usando respaldo ${GEMINI_FALLBACK_MODEL}.`
    );

    const result = await runner(GEMINI_FALLBACK_MODEL, input);
    return { text: result.text, model: GEMINI_FALLBACK_MODEL };
  }
}
