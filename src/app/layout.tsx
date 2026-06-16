import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { AjustesProvider } from "@/components/ajustes-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ListaSmart — Lista de la compra colaborativa con Soysuper",
  description:
    "Crea listas de la compra compartidas con precios reales de Soysuper.com. Varios usuarios pueden añadir productos, ver quién hace la compra y personalizar la interfaz.",
  keywords: [
    "lista de la compra",
    "soysuper",
    "scraping",
    "colaborativa",
    "precios",
    "supermercado",
  ],
  authors: [{ name: "ListaSmart" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "ListaSmart",
    description:
      "Lista de la compra colaborativa con precios reales de Soysuper",
    siteName: "ListaSmart",
    type: "website",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#059669",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <AjustesProvider>{children}</AjustesProvider>
        <Toaster />
      </body>
    </html>
  );
}
