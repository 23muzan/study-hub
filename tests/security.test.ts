import { describe, it, expect } from "vitest";
import {
  ALLOWED_ORIGINS,
  MAX_FILE_SIZE,
  PAGES_HOSTNAME,
  GeneratedQuestionsSchema,
  GenerateTestSchema,
  corsHeaders,
  errorResponse,
  exceedsMaxFileSize,
  isOriginAllowed,
  isQuotaError,
} from "@/lib/security";

describe("isOriginAllowed", () => {
  it("acepta el dominio exacto del proyecto y localhost:3000", () => {
    expect(isOriginAllowed("https://study-hub-3kp.pages.dev")).toBe(true);
    expect(isOriginAllowed("http://localhost:3000")).toBe(true);
    expect(ALLOWED_ORIGINS).toContain("https://study-hub-3kp.pages.dev");
    expect(PAGES_HOSTNAME).toBe("study-hub-3kp.pages.dev");
  });

  it("acepta subdominios de preview (*.study-hub-3kp.pages.dev)", () => {
    expect(isOriginAllowed("https://abc123.study-hub-3kp.pages.dev")).toBe(true);
    expect(isOriginAllowed("https://rama-1.study-hub-3kp.pages.dev")).toBe(true);
  });

  it.each([
    ["vacío", ""],
    ["pages.dev a secas", "https://pages.dev"],
    ["http en el dominio", "http://study-hub-3kp.pages.dev"],
    ["puerto distinto", "https://study-hub-3kp.pages.dev:8443"],
    ["dominio parecido con prefijo", "https://evil-study-hub-3kp.pages.dev"],
    ["dominio sufijado", "https://study-hub-3kp.pages.dev.evil.com"],
    ["subdominio sufijado", "https://sub.study-hub-3kp.pages.dev.evil.com"],
    ["localhost con puerto distinto", "http://localhost:3001"],
    ["localhost con sufijo", "http://localhost:3000.evil.com"],
    ["esquema javascript", "javascript:alert(1)"],
    ["origen nulo", "null"],
  ])("rechaza %s", (_label, origin) => {
    expect(isOriginAllowed(origin)).toBe(false);
  });
});

describe("corsHeaders", () => {
  it("incluye Access-Control-Allow-Origin solo si el origen está permitido", () => {
    const ok = corsHeaders("https://study-hub-3kp.pages.dev");
    expect(ok["Access-Control-Allow-Origin"]).toBe("https://study-hub-3kp.pages.dev");
    expect(ok.Vary).toBe("Origin");

    const evil = corsHeaders("https://evil.example.com");
    expect(evil["Access-Control-Allow-Origin"]).toBeUndefined();
    expect(evil.Vary).toBe("Origin");

    const none = corsHeaders(null);
    expect(none["Access-Control-Allow-Origin"]).toBeUndefined();
  });
});

describe("errorResponse", () => {
  it("devuelve JSON con estado, mensaje y CORS cuando el origen está permitido", async () => {
    const res = errorResponse("Algo falló", 429, "https://study-hub-3kp.pages.dev");
    expect(res.status).toBe(429);
    expect(res.headers.get("content-type")).toBe("application/json");
    expect(res.headers.get("access-control-allow-origin")).toBe(
      "https://study-hub-3kp.pages.dev"
    );
    expect(await res.json()).toEqual({ error: "Algo falló" });
  });

  it("no añade CORS para orígenes no permitidos", () => {
    const res = errorResponse("Prohibido", 403, "https://evil.example.com");
    expect(res.status).toBe(403);
    expect(res.headers.get("access-control-allow-origin")).toBeNull();
  });
});

describe("exceedsMaxFileSize", () => {
  it("acepta exactamente 8 MB y rechaza 8 MB + 1 byte", () => {
    const exact = Buffer.alloc(MAX_FILE_SIZE).toString("base64");
    const over = Buffer.alloc(MAX_FILE_SIZE + 1).toString("base64");
    expect(exceedsMaxFileSize(exact)).toBe(false);
    expect(exceedsMaxFileSize(over)).toBe(true);
    expect(exceedsMaxFileSize(`data:application/pdf;base64,${exact}`)).toBe(false);
    expect(exceedsMaxFileSize(`data:application/pdf;base64,${over}`)).toBe(true);
    expect(MAX_FILE_SIZE).toBe(8 * 1024 * 1024);
  });
});

describe("GenerateTestSchema", () => {
  const file = {
    name: "apuntes.pdf",
    mime: "application/pdf",
    data: "data:application/pdf;base64,AAAA",
  };

  it("acepta una petición válida con archivo", () => {
    const res = GenerateTestSchema.safeParse({
      subject: "Historia",
      notes: "La Edad Media",
      count: "10",
      difficulty: "Examen",
      penalty: false,
      file,
    });
    expect(res.success).toBe(true);
  });

  it("rechaza asignatura vacía, MIME no permitido y cantidad fuera de la lista", () => {
    expect(GenerateTestSchema.safeParse({ subject: "", notes: "x" }).success).toBe(false);
    expect(
      GenerateTestSchema.safeParse({
        subject: "Historia",
        notes: "x",
        file: { ...file, mime: "text/html" },
      }).success
    ).toBe(false);
    expect(
      GenerateTestSchema.safeParse({ subject: "Historia", notes: "x", count: "7" }).success
    ).toBe(false);
  });

  it("rechaza apuntes de más de 50 000 caracteres", () => {
    const res = GenerateTestSchema.safeParse({
      subject: "Historia",
      notes: "a".repeat(50001),
    });
    expect(res.success).toBe(false);
  });
});

describe("GeneratedQuestionsSchema", () => {
  const validQuestion = {
    question: "¿Cuánto es 2+2?",
    options: ["3", "4", "5", "6"],
    correctAnswer: 1,
    explanation: "2+2=4.",
  };

  it("acepta un array válido de preguntas", () => {
    const res = GeneratedQuestionsSchema.safeParse([validQuestion]);
    expect(res.success).toBe(true);
  });

  it("rechaza arrays vacíos, opciones que no son 4 o índice fuera de rango", () => {
    expect(GeneratedQuestionsSchema.safeParse([]).success).toBe(false);
    expect(
      GeneratedQuestionsSchema.safeParse([
        { ...validQuestion, options: ["3", "4", "5"] },
      ]).success
    ).toBe(false);
    expect(
      GeneratedQuestionsSchema.safeParse([
        { ...validQuestion, correctAnswer: 4 },
      ]).success
    ).toBe(false);
    expect(
      GeneratedQuestionsSchema.safeParse([{ ...validQuestion, question: "  " }]).success
    ).toBe(false);
  });
});

describe("isQuotaError", () => {
  it("detecta errores de cuota, 429 y saturación", () => {
    expect(isQuotaError({ status: 429 })).toBe(true);
    expect(isQuotaError(new Error("429 Too Many Requests"))).toBe(true);
    expect(isQuotaError({ message: "RESOURCE_EXHAUSTED: quota exceeded" })).toBe(true);
    expect(isQuotaError(new Error("rate limit reached"))).toBe(true);
  });

  it("no confunde errores normales con cuota", () => {
    expect(isQuotaError({ status: 400, message: "Bad Request" })).toBe(false);
    expect(isQuotaError(new Error("Respuesta inválida"))).toBe(false);
    expect(isQuotaError(null)).toBe(false);
  });
});
