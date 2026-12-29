import type { Metadata } from "next";
import { Outfit, Work_Sans } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Navbar } from "@/components/navbar";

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
        url: "/og-image.png",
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
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${outfit.variable} ${workSans.variable} font-sans antialiased min-h-screen bg-background text-foreground`}>
        <ThemeProvider>
          <Navbar />
          <main className="max-w-6xl mx-auto px-4 pb-12 space-y-8">{children}</main>
        </ThemeProvider>
      </body>
    </html>
  );
}
