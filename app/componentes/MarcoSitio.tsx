'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { MotionConfig } from 'framer-motion';
import Header from '../Header';
import Footer from '../Footer';
import BarraProgreso from '../BarraProgreso';
import SelectorCamisetas from '../SelectorCamisetas';
import CursorBlanquiazul from './wow/CursorBlanquiazul';
import AmbienteEstadio from './wow/AmbienteEstadio';
import HuevoDePascua from './wow/HuevoDePascua';

// Estructura común a todas las páginas: header, pie, selector de camiseta y
// la capa "wow". En la página de homenaje del Fokker se apagan el sonido de
// tribuna y la celebración, por respeto.

export default function MarcoSitio({ children }: { children: ReactNode }) {
  const ruta = usePathname();
  const solemne = ruta.startsWith('/fokker');
  // El paseo 3D tiene su propio sonido y necesita la pantalla limpia
  const inmersiva = ruta.startsWith('/murales');
  // En /barrio pone el ambiente el karaoke de la tribuna
  const conCanticos = ruta.startsWith('/barrio');

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[600] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:font-bold focus:text-[#0B132B] focus:shadow-xl"
      >
        Saltar al contenido
      </a>
      <BarraProgreso />
      <Header />

      {/* overflow-x-clip (en vez de overflow-hidden) permite position: sticky */}
      <main
        id="contenido"
        tabIndex={-1}
        className="relative min-h-screen overflow-x-clip bg-paper text-paper-ink transition-colors duration-500 focus:outline-none"
      >
        {children}
      </main>

      <Footer />
      {!inmersiva && <SelectorCamisetas />}

      {/* ===== Capa WOW (cada línea es independiente: borrar para descartar) ===== */}
      {/* aro que sigue al mouse */}
      <CursorBlanquiazul />
      {/* sonido de La Caldera con Web Audio (no en el homenaje) */}
      {!solemne && !inmersiva && !conCanticos && <AmbienteEstadio />}
      {/* escribe "alianza" o "125" (no en el homenaje) */}
      {!solemne && <HuevoDePascua />}
    </MotionConfig>
  );
}
