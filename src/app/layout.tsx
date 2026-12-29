import type { Metadata } from "next";
import { Outfit, Work_Sans } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { LangProvider } from "@/components/i18n-provider";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", weight: ["300","400","500","600","700"] });
const workSans = Work_Sans({ subsets: ["latin"], variable: "--font-work-sans", weight: ["300","400","500","600","700"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://study-hub-3kp.pages.dev"),
  title: {
    template: "%s | StudyHub",
    default: "StudyHub - Estudio inteligente",
  },
  description:
    "Genera tests, flashcards y resúmenes con IA. App EdTech gratuita y móvil primera para el sistema educativo español.",
  keywords: [
    "estudio",
    "test",
    "flashcards",
    "resumen",
    "ia",
    "educación",
    "gemini",
    "supabase",
    "español",
  ],
  authors: [{ name: "StudyHub" }],
  openGraph: {
    title: "StudyHub - Estudio inteligente",
    description:
      "Genera tests, flashcards y resúmenes con IA. Gratis, móvil primero y 100 % Edge Runtime.",
    type: "website",
    locale: "es_ES",
    siteName: "StudyHub",
    images: [
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
        alt: "StudyHub",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "StudyHub - Estudio inteligente",
    description:
      "Genera tests, flashcards y resúmenes con IA. Gratis y móvil primero.",
  },
  robots: {
    index: true,
    follow: true,
  },
  manifest: "/manifest.json",
  icons: [
    {
      rel: "icon",
      type: "image/svg+xml",
      sizes: "any",
      url: "/icon-192.svg",
    },
    {
      rel: "apple-touch-icon",
      type: "image/svg+xml",
      sizes: "180x180",
      url: "/icon-192.svg",
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#2563EB" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="StudyHub" />
      </head>
      <body className={`${outfit.variable} ${workSans.variable} font-sans antialiased min-h-screen bg-background text-foreground`}>
        <ThemeProvider>
          <LangProvider>
            <Navbar />
            <main className="max-w-6xl mx-auto px-4 pb-12 space-y-8">{children}</main>
            <Footer />
          </LangProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
