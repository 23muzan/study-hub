import { describe, it, expect } from "vitest";
import {
  RATE_LIMIT_MAX_REQUESTS,
  RATE_LIMIT_WINDOW_MS,
  getClientIP,
  rateLimit,
} from "@/lib/rate-limit";

function uniqueIp(label: string) {
  return `${label}-${Math.random().toString(36).slice(2)}-${Date.now()}`;
}

describe("rateLimit", () => {
  it(`permite ${RATE_LIMIT_MAX_REQUESTS} peticiones y bloquea la siguiente`, () => {
    const ip = uniqueIp("ip");
    const now = 1_000_000;
    for (let i = 0; i < RATE_LIMIT_MAX_REQUESTS; i++) {
      const res = rateLimit(ip, now);
      expect(res.allowed).toBe(true);
      expect(res.remaining).toBe(RATE_LIMIT_MAX_REQUESTS - 1 - i);
    }
    const blocked = rateLimit(ip, now);
    expect(blocked).toEqual({ allowed: false, remaining: 0 });
    // Sigue bloqueada dentro de la misma ventana
    expect(rateLimit(ip, now + RATE_LIMIT_WINDOW_MS - 1).allowed).toBe(false);
  });

  it("reinicia el contador al pasar la ventana de tiempo", () => {
    const ip = uniqueIp("reset");
    const now = 2_000_000;
    for (let i = 0; i < RATE_LIMIT_MAX_REQUESTS; i++) rateLimit(ip, now);
    expect(rateLimit(ip, now).allowed).toBe(false);

    const after = rateLimit(ip, now + RATE_LIMIT_WINDOW_MS + 1);
    expect(after.allowed).toBe(true);
    expect(after.remaining).toBe(RATE_LIMIT_MAX_REQUESTS - 1);
  });

  it("aísla los límites por IP", () => {
    const a = uniqueIp("a");
    const b = uniqueIp("b");
    const now = 3_000_000;
    for (let i = 0; i < RATE_LIMIT_MAX_REQUESTS; i++) rateLimit(a, now);
    expect(rateLimit(a, now).allowed).toBe(false);
    expect(rateLimit(b, now).allowed).toBe(true);
  });
});

describe("getClientIP", () => {
  it("prioriza CF-Connecting-IP (no falsificable en Cloudflare)", () => {
    const req = new Request("https://study-hub-3kp.pages.dev/api/summary", {
      headers: {
        "cf-connecting-ip": "203.0.113.10",
        "x-forwarded-for": "1.2.3.4, 5.6.7.8",
        "x-real-ip": "9.9.9.9",
      },
    });
    expect(getClientIP(req)).toBe("203.0.113.10");
  });

  it("usa x-real-ip si no hay CF-Connecting-IP", () => {
    const req = new Request("https://example.com", {
      headers: { "x-real-ip": "198.51.100.2", "x-forwarded-for": "1.2.3.4" },
    });
    expect(getClientIP(req)).toBe("198.51.100.2");
  });

  it("usa la primera IP de X-Forwarded-For", () => {
    const req = new Request("https://example.com", {
      headers: { "x-forwarded-for": "198.51.100.3, 10.0.0.1" },
    });
    expect(getClientIP(req)).toBe("198.51.100.3");
  });

  it("devuelve unknown si no hay cabeceras de IP", () => {
    expect(getClientIP(new Request("https://example.com"))).toBe("unknown");
  });
});
