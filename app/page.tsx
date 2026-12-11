'use client';

import { motion } from 'framer-motion';
import { useTheme } from './context/ThemeContext';
import { ANIO_ACTUAL, ANIOS_HISTORIA, TOTAL_TITULOS } from './datos/club';
import CamisetaInteractiva from './componentes/wow/CamisetaInteractiva';
import RelojHistoria from './componentes/wow/RelojHistoria';
import TextoCinetico from './componentes/wow/TextoCinetico';
import BotonMagnetico from './componentes/wow/BotonMagnetico';
import CintaTitulos from './componentes/wow/CintaTitulos';
import IntroCentenario from './componentes/wow/IntroCentenario';
import ExplorarAliancismo from './componentes/ExplorarAliancismo';

import FondoCamiseta from './FondoCamiseta';
import ContadorTitulos from './ContadorTitulos';
import TimelineHistoria from './TimelineHistoria';
import EscudoParallax from './EscudoParallax';
import MuseoLeyendas from './MuseoLeyendas';
import EstadioMatute from './EstadioMatute';
import CarruselMurales from './CarruselMurales';
import JugadaRecortada from "./componentes/JugadaRecortada";
import JugadaRevivida from "./componentes/JugadaRevivida";

export default function Home() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const isLight = theme === 'light';
  const isThird = theme === 'third';

  return (
    <>
      {/* intro 1901 → 2026, una vez por sesión (solo en la portada) */}
      <IntroCentenario />

        {/* =========================================
            SECCIÓN 1: HERO (Camiseta y Textos)
            ========================================= */}
        <section id="inicio" aria-label="Portada" className="relative pt-32 pb-20">
          {/* Fondo que imita la tela de la camiseta elegida */}
          <FondoCamiseta />

          <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
            <div className="flex flex-col lg:flex-row items-center justify-between min-h-[80vh] gap-12">
              {/* SECCIÓN IZQUIERDA: Textos y Botones */}
              <motion.div
                className={`w-full lg:w-1/2 flex flex-col items-start p-7 md:p-12 rounded-3xl backdrop-blur-md border shadow-2xl bg-paper/90 border-paper-line ${
                  isThird ? 'border-[#D4AF37]/40' : ''
                }`}
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
              >
                <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-paper-line bg-paper-card px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-accent-p">
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent-p anim-titilar" />
                  Temporada {ANIO_ACTUAL} · {ANIOS_HISTORIA} años
                </span>

                <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-extrabold uppercase leading-[0.95] tracking-tight mb-6 text-paper-ink">
                  <TextoCinetico texto="El orgullo de" />
                  <br />
                  <TextoCinetico
                    texto="La Victoria"
                    retraso={0.35}
                    className="text-accent-p"
                  />
                </h1>

                <p className="text-base md:text-lg mb-8 max-w-lg text-paper-muted leading-relaxed">
                  Más que un club, una pasión que se lleva en la sangre. Descubre la historia, los
                  ídolos y la gloria de {TOTAL_TITULOS} títulos nacionales del equipo más querido del Perú.
                </p>
                <div className="flex flex-wrap gap-3 sm:gap-4 mb-8">
                  <BotonMagnetico
                    href="#historia"
                    className="bg-accent-p text-on-accent shadow-lg shadow-[rgba(var(--glow),0.35)] hover:brightness-110"
                  >
                    Explorar la historia
                    <span aria-hidden>→</span>
                  </BotonMagnetico>
                  <BotonMagnetico
                    href="#leyendas"
                    className="border-2 border-paper-ink/25 text-paper-ink hover:border-paper-ink hover:bg-paper-ink/5"
                  >
                    Conocer a las leyendas
                  </BotonMagnetico>
                </div>

                <RelojHistoria />
              </motion.div>

              {/* SECCIÓN DERECHA: La Camiseta Interactiva (3D + giroscopio) */}
              <motion.div
                className="w-full lg:w-1/2 flex justify-center relative"
                initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                <div
                  aria-hidden
                  className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] blur-[100px] rounded-full transition-colors duration-500 ${
                    isDark ? 'bg-blue-500/20' : isLight ? 'bg-blue-500/25' : 'bg-amber-400/25'
                  }`}
                ></div>
                <CamisetaInteractiva />
              </motion.div>
            </div>
          </div>

          {/* INDICADOR DE SCROLL */}
          <motion.div
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity, delay: 1 }}
            className={`absolute bottom-10 left-1/2 z-10 transform -translate-x-1/2 flex flex-col items-center ${
              isThird ? 'text-amber-200/80' : isDark ? 'text-gray-400' : 'text-gray-500'
            }`}
          >
            <span className="text-xs uppercase tracking-widest mb-2">Descubre más</span>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path>
            </svg>
          </motion.div>
        </section>

        {/* =========================================
            SECCIÓN 1.5: LA JUGADA RECORTADA
            ========================================= */}
        <JugadaRecortada />
       {/* <JugadaRevivida />*/ }

        {/* =========================================
            SECCIÓN 1.5: CARRUSEL DE MURALES
            ========================================= */}
        <CarruselMurales />

        {/* WOW: cinta de años de títulos movida por el scroll (CSS scroll-driven) */}
        <CintaTitulos />

        {/* SECCIÓN 2: CONTADOR DE TÍTULOS */}
        <ContadorTitulos />

        {/* SECCIÓN 3: LÍNEA DE TIEMPO HISTÓRICA */}
        <TimelineHistoria />

        {/* SECCIÓN 4: MUSEO DE LEYENDAS */}
        <MuseoLeyendas />

        {/* SECCIÓN 5: ESTADIO ALEJANDRO VILLANUEVA */}
        <EstadioMatute />

        {/* SECCIÓN 6: PARALLAX DEL ESCUDO */}
        <EscudoParallax />
        {/* PUERTAS A LAS OTRAS PÁGINAS */}
        <ExplorarAliancismo />
    </>
  );
}
