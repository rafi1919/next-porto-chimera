import type { Metadata } from "next";
import { Archivo, Geist_Mono } from "next/font/google";
import { Toaster } from 'sonner';

import "./globals.css";
import { Providers } from "./providers";
const archivo = Archivo({
  variable: "--font-archivo",
  axes: ["wdth"],
  display: "swap",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "rainoutside",
  description: "Portfolio of Rafi Alifianto",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (

    <html lang="en" className={`${archivo.variable} ${geistMono.variable}`}>
      <body className="antialiased">
        <Providers>
          {children}
          <Toaster position="top-right" richColors />
        </Providers>
      </body>
    </html>
  );
}
