import { describe, it, expect, vi } from "vitest";
import {
  GEMINI_FALLBACK_MODEL,
  GEMINI_PRIMARY_MODEL,
  generateGeminiText,
  shouldUseGeminiFallback,
  type GeminiInput,
  type GeminiRunner,
} from "@/lib/gemini";

describe("shouldUseGeminiFallback", () => {
  it("activa el respaldo con 429, 503 o mensajes de cuota/saturación", () => {
    expect(shouldUseGeminiFallback({ status: 429 })).toBe(true);
    expect(shouldUseGeminiFallback({ status: 503 })).toBe(true);
    expect(shouldUseGeminiFallback(new Error("503 Service Unavailable"))).toBe(true);
    expect(shouldUseGeminiFallback(new Error("RESOURCE_EXHAUSTED"))).toBe(true);
    expect(shouldUseGeminiFallback(new Error("The model is overloaded"))).toBe(true);
  });

  it("no activa el respaldo con errores 400/401/500 genéricos", () => {
    expect(shouldUseGeminiFallback({ status: 400, message: "Bad Request" })).toBe(false);
    expect(shouldUseGeminiFallback({ status: 401, message: "Unauthorized" })).toBe(false);
    expect(shouldUseGeminiFallback(new Error("Error desconocido"))).toBe(false);
    expect(shouldUseGeminiFallback(null)).toBe(false);
  });
});

describe("generateGeminiText", () => {
  it("usa gemini-2.5-flash directamente si responde bien", async () => {
    const calls: string[] = [];
    const runner: GeminiRunner = async (model) => {
      calls.push(model);
      return { text: "respuesta" };
    };

    const out = await generateGeminiText("hola", { runner });
    expect(out).toEqual({ text: "respuesta", model: GEMINI_PRIMARY_MODEL });
    expect(calls).toEqual([GEMINI_PRIMARY_MODEL]);
  });

  it("ante 429 en el principal reintenta una sola vez con gemini-2.5-flash-lite", async () => {
    const calls: string[] = [];
    const inputs: GeminiInput[] = [];
    const runner: GeminiRunner = async (model, input) => {
      calls.push(model);
      inputs.push(input);
      if (model === GEMINI_PRIMARY_MODEL) {
        throw Object.assign(new Error("429 Too Many Requests"), { status: 429 });
      }
      return { text: "desde el respaldo" };
    };
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    const out = await generateGeminiText("hola", { runner });
    expect(out).toEqual({ text: "desde el respaldo", model: GEMINI_FALLBACK_MODEL });
    expect(calls).toEqual([GEMINI_PRIMARY_MODEL, GEMINI_FALLBACK_MODEL]);
    expect(inputs[0]).toBe(inputs[1]);
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });

  it("ante 503 en el principal también usa el respaldo", async () => {
    const calls: string[] = [];
    const runner: GeminiRunner = async (model) => {
      calls.push(model);
      if (model === GEMINI_PRIMARY_MODEL) {
        throw new Error("[503 Service Unavailable] high demand");
      }
      return { text: "ok" };
    };
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const out = await generateGeminiText("texto", { runner });
    expect(out.model).toBe(GEMINI_FALLBACK_MODEL);
    expect(calls).toEqual([GEMINI_PRIMARY_MODEL, GEMINI_FALLBACK_MODEL]);
    warn.mockRestore();
  });

  it("no usa el respaldo ante un error 400 y propaga el error", async () => {
    const calls: string[] = [];
    const runner: GeminiRunner = async (model) => {
      calls.push(model);
      throw Object.assign(new Error("400 Bad Request"), { status: 400 });
    };
    await expect(generateGeminiText("hola", { runner })).rejects.toThrow("400 Bad Request");
    expect(calls).toEqual([GEMINI_PRIMARY_MODEL]);
  });

  it("propaga el error si también falla el respaldo", async () => {
    const runner: GeminiRunner = async (model) => {
      throw Object.assign(new Error(`${model} caído`), { status: model === GEMINI_PRIMARY_MODEL ? 429 : 503 });
    };
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await expect(generateGeminiText("hola", { runner })).rejects.toThrow(
      `${GEMINI_FALLBACK_MODEL} caído`
    );
    warn.mockRestore();
  });
});
