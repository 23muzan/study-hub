import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Navbar } from "@/components/navbar";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "StudyHub - Estudio inteligente",
  description: "Genera tests, flashcards y repasos con IA. App EdTech gratuita y móvil primera.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased min-h-screen bg-background text-foreground`}>
        <ThemeProvider>
          <Navbar />
          <main className="max-w-6xl mx-auto px-4 pb-12 space-y-8">{children}</main>
        </ThemeProvider>
      </body>
    </html>
  );
}
