import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Nome Perfeito - Gerador de Nomes para Bebês",
  description: "Encontre o nome ideal para seu bebê com base em suas preferências e valores familiares. Sugestões personalizadas e significativas.",
  keywords: ["nomes para bebês", "gerador de nomes", "nomes significativos", "escolha de nome", "nomes personalizados"],
  authors: [{ name: "Nome Perfeito" }],
  openGraph: {
    title: "Nome Perfeito - Gerador de Nomes para Bebês",
    description: "Encontre o nome ideal para seu bebê com base em suas preferências e valores familiares",
    url: "https://nomeperfeito.com",
    siteName: "Nome Perfeito",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Nome Perfeito - Gerador de Nomes para Bebês",
    description: "Encontre o nome ideal para seu bebê com base em suas preferências e valores familiares",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
