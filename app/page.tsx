'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useTheme } from './context/ThemeContext';

import Header from './Header';
import FondoCamiseta from './FondoCamiseta';
import ContadorTitulos from './ContadorTitulos';
import TimelineHistoria from './TimelineHistoria';
import EscudoParallax from './EscudoParallax';
import MuseoLeyendas from './MuseoLeyendas';
import EstadioMatute from './EstadioMatute';
import BarraProgreso from './BarraProgreso';
import Footer from './Footer';
import SelectorCamisetas from './SelectorCamisetas';
import CarruselMurales from './CarruselMurales';

export default function Home() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const isLight = theme === 'light';
  const isThird = theme === 'third';

  return (
    <>
      <BarraProgreso />
      <Header />

      {/* overflow-x-clip (en vez de overflow-hidden) permite que el
          position: sticky del escudo funcione. */}
      <main
        id="inicio"
        className="relative min-h-screen overflow-x-clip bg-paper text-paper-ink transition-colors duration-500"
      >
        {/* =========================================
            SECCIÓN 1: HERO (Camiseta y Textos)
            ========================================= */}
        <section className="relative pt-32 pb-20">
          {/* Fondo que imita la tela de la camiseta elegida */}
          <FondoCamiseta />

          <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
            <div className="flex flex-col lg:flex-row items-center justify-between min-h-[80vh] gap-12">
              {/* SECCIÓN IZQUIERDA: Textos y Botones */}
              <motion.div
                className={`w-full lg:w-1/2 flex flex-col items-start p-8 md:p-12 rounded-3xl backdrop-blur-md border ${
                  isDark
                    ? 'bg-white/90 border-[#0B132B]/20 shadow-xl' // Alterna: Blanca y texto oscuro
                    : isLight
                    ? 'bg-white/70 border-[#0B132B]/10 shadow-2xl'
                    : 'bg-[#F3EDDC]/90 border-[#D4AF37]/40 shadow-2xl' // Tercera: crema sobre negro/dorado
                }`}
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
              >
                <span
                  className={`font-semibold tracking-wider uppercase mb-4 ${
                    isDark ? 'text-blue-600' : isLight ? 'text-red-600' : 'text-red-600'
                  }`}
                >
                 {//temporara 2026
                 }
                </span>

                <h1
                  className={`text-4xl md:text-5xl lg:text-7xl font-extrabold leading-tight mb-6 ${
                    isDark ? 'text-[#0B132B]' : isLight ? 'text-[#0B132B]' : 'text-[#0B132B]'
                  }`}
                >
                  {//El Orgullo de
                  } 
                  <br />
                  <span
                    className={`text-transparent bg-clip-text bg-gradient-to-r ${
                      isDark
                        ? 'from-[#0B132B] to-blue-600'
                        : isLight
                        ? 'from-[#0B132B] to-red-600'
                        : 'from-[#0B132B] to-red-600'
                    }`}
                  >
                    {//La Victoria (degradado)
                    }
                  </span>
                </h1>

                <p
                  className={`text-lg mb-10 max-w-lg ${
                    isDark ? 'text-gray-700' : isLight ? 'text-gray-700' : 'text-gray-700'
                  }`}
                >
                  {
                 // Más que un club, una pasión que se lleva en la sangre. Descubre la historia, los ídolos y la gloria del equipo más querido del Perú.
                  }
                </p>

                {/* <div className="flex flex-wrap gap-4">
                  <Link
                    href="#historia"
                    className={`font-bold py-4 px-8 rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg ${
                      isDark
                        ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/30'
                        : 'bg-red-600 hover:bg-red-700 text-white shadow-red-500/30'
                    }`}
                  >
                    
                    Explorar Historia
                    
                  </Link>
                  <Link
                    href="#tienda"
                    className={`bg-transparent border-2 font-bold py-4 px-8 rounded-full transition-all duration-300 ${
                      isDark
                        ? 'border-white/30 text-white hover:border-white hover:bg-white/10'
                        : 'border-[#0B132B]/30 text-[#0B132B] hover:border-[#0B132B] hover:bg-black/5'
                    }`}
                  >
                    
                    Comprar Camiseta
                    
                  </Link>
                </div> */}
              </motion.div>

              {/* SECCIÓN DERECHA: La Camiseta Animada */}
              <motion.div
                className="w-full lg:w-1/2 flex justify-center relative"
                initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                <div
                  className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] blur-[100px] rounded-full transition-colors duration-500 ${
                    isDark ? 'bg-blue-500/20' : isLight ? 'bg-red-500/20' : 'bg-amber-400/25'
                  }`}
                ></div>
                <Image
                  src={
                    isDark
                      ? '/alterna.png' // Si es alterna, muestra alterna.png
                      : isLight
                      ? '/camiseta-alianza-lima.png' // Si es titular, muestra la original
                      : '/retro.png' // Si es retro, muestra la del 125
                  }
                  alt="Camiseta Alianza Lima"
                  width={600}
                  height={600}
                  className="object-contain drop-shadow-2xl z-10 transition-opacity duration-500"
                  priority
                />
              </motion.div>
            </div>
          </div>

          {/* INDICADOR DE SCROLL */}
          <motion.div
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
            SECCIÓN 1.5: CARRUSEL DE MURALES
            ========================================= */}
        <CarruselMurales />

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
      </main>

      {/* El pie de página */}
      <Footer />
      <SelectorCamisetas />
    </>
  );
}
