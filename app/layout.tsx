import type { Metadata } from "next";
import { Geist, Geist_Mono, Barlow_Condensed } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from './context/ThemeContext';
import MarcoSitio from './componentes/MarcoSitio';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Tipografía deportiva condensada para títulos y cifras
const barlow = Barlow_Condensed({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: "Alianza Lima | 125 años de historia",
    template: "%s | Alianza Lima · 125 años",
  },
  description:
    "Historia, palmarés, leyendas y escudo del Club Alianza Lima. Proyecto de portafolio no oficial.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-theme inicial = "dark" (igual que ThemeContext). ThemeContext lo
    // actualiza en el cliente; suppressHydrationWarning evita avisos por ese cambio.
    <html
      lang="es"
      data-theme="dark"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${barlow.variable}`}
    >
      <body>
        <ThemeProvider>
          <MarcoSitio>{children}</MarcoSitio>
        </ThemeProvider>
      </body>
    </html>
  );
}
