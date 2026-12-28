# StudyHub Pro

Aplicación web para generar tests tipo examen a partir de apuntes o archivos (PDF, imagen o texto), repasar fallos y seguir el progreso. Construida con Next.js 15 (App Router), Supabase (Auth + PostgreSQL con RLS) y Google Gemini.

## Requisitos

- Node.js 20+ y npm.
- Un proyecto de Supabase (plan gratuito).
- Una clave de API de Google AI Studio para Gemini (plan gratuito).

## Variables de entorno

Crea `.env.local` en la raíz (nunca lo subas al repositorio):

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
GEMINI_API_KEY=
```

`GEMINI_API_KEY` solo se usa en el servidor (rutas `/api/generate-test` y `/api/summary`). En producción, configúrala como variable/secret en Cloudflare Pages, no en `wrangler.toml`.

## Base de datos (Supabase)

1. Abre **SQL Editor** en tu proyecto de Supabase.
2. Ejecuta el contenido completo de [`supabase/schema.sql`](supabase/schema.sql).

El script crea las tablas `profiles`, `tests`, `test_questions` y `failed_questions`, activa RLS con políticas por usuario y concede los `GRANT` mínimos a `authenticated` y `service_role`. **Sin los `GRANT` de tabla, Postgres devuelve `permission denied` aunque las políticas RLS permitan la operación.**

3. En **Authentication → URL Configuration**:
   - `Site URL`: la URL pública de la app (p. ej. `https://study-hub-3kp.pages.dev`).
   - `Redirect URLs`: la misma URL y `https://study-hub-3kp.pages.dev/**`.
4. No es necesario crear triggers en `auth.users`: el perfil se crea con un `upsert` desde el cliente al iniciar sesión.

## Desarrollo

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Scripts

| Script | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo. |
| `npm run build` | Build de producción. |
| `npm run start` | Sirve el build de producción. |
| `npm run lint` | ESLint (`next/core-web-vitals` + TypeScript). |
| `npm test` | Tests unitarios con Vitest. |
| `npm run build:pages` | Build para Cloudflare Pages con `@cloudflare/next-on-pages`. |
| `npm run preview` | Previsualización local con Wrangler. |

## Tests

Las pruebas unitarias están en `tests/` y cubren:

- `exam.test.ts`: corrección de exámenes, nota sobre 10 y penalización.
- `security.test.ts`: CORS por origen permitido, validación Zod y detección de cuota.
- `gemini.test.ts`: modelo principal, fallback ante 429/503 y errores.
- `rate-limit.test.ts`: límite por sesión/IP y limpieza de entradas caducadas.
- `print-sheet.test.ts`: hoja imprimible y escape de HTML.

```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
```

## Seguridad

- Las rutas de API exigen sesión de Supabase (401 si no hay sesión) y validan el `Origin` (403).
- Las respuestas de la IA se validan con Zod antes de usarse; los cuerpos tienen límite de tamaño.
- RLS activado en todas las tablas: cada usuario solo accede a sus filas.
- Cabeceras de seguridad globales en `next.config.ts` (`nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).

### Nota sobre `npm audit`

`npm audit --omit=dev` reporta avisos en `next@15.5.2` (postcss y sharp). Se mantiene `15.5.2` porque `@cloudflare/next-on-pages@1.13.16` (última versión) declara compatibilidad solo hasta esa versión y actualizar rompe `npm ci`. La app no usa `next/image` ni Server Actions, que son los puntos afectados por los avisos principales. Revisar de nuevo cuando `next-on-pages` publique soporte para versiones más recientes de Next.

## Despliegue en Cloudflare Pages

- Comando de build: `npm run build:pages`.
- Directorio de salida: `.vercel/output/static`.
- Define `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` y `GEMINI_API_KEY` en el panel de Cloudflare Pages.
- `next-on-pages` no funciona en Windows (necesita el build de Vercel en Linux); usa WSL o despliega desde Cloudflare.
