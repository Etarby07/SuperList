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
  title: "ListaSmart — Lista de la compra con precios de Soysuper",
  description: "Crea tu lista de la compra con precios reales extraídos en vivo de Soysuper.com mediante web scraping. Compara, ahorra y compra mejor.",
  keywords: ["lista de la compra", "soysuper", "scraping", "precios", "supermercado", "Mercadona", "Carrefour"],
  authors: [{ name: "ListaSmart" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "ListaSmart",
    description: "Lista de la compra inteligente con precios reales de Soysuper",
    siteName: "ListaSmart",
    type: "website",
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
