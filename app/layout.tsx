import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Toaster } from "sonner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const display = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "WELIYA - Assurance Santé Digitale",
  description:
    "Plateforme digitale d'assurance santé pour le Sénégal et la zone UEMOA. Gérez vos contrats, consultations et paiements mobile money.",
  keywords: [
    "assurance santé",
    "Sénégal",
    "UEMOA",
    "mobile money",
    "télémédecine",
    "CMU",
  ],
  authors: [{ name: "WELIYA" }],
  viewport: "width=device-width, initial-scale=1, maximum-scale=1",
  themeColor: "#0D9668",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${display.variable} font-sans antialiased`}
      >
        <Providers>{children}</Providers>
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
