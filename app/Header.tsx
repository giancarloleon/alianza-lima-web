'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useTheme } from './context/ThemeContext';

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const isLight = theme === 'light';
  const isThird = theme === 'third';

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolled
          ? isDark || isThird
            ? 'bg-transparent'
            : 'bg-white/90 backdrop-blur-md shadow-md'
          : isDark || isThird
          ? 'bg-transparent'
          : 'bg-white'
      }`}
    >
      {/* CUELLO PARA LA TITULAR (light) */}
      {isLight && (
        <>
          <div className="absolute top-0 left-0 w-full h-[110px] pointer-events-none -z-10 hidden md:block">
            <svg viewBox="0 0 100 18" preserveAspectRatio="none" className="w-full h-full drop-shadow-md">
              <path d="M0,0 L100,0 L110,10 Q27,25 0,10 Z" fill="#ffffff" />
              <path d="M0,0 L59,0 L47,6 Q20,25 -18,6 Z" fill="#0B132B" />
              <path
                d="M1,9 Q26,26 110,10 L100,40"
                fill="none"
                stroke="#0B132B"
                strokeWidth="0.6"
                strokeDasharray="2.5 0.8"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="absolute top-0 left-0 w-full h-[90px] pointer-events-none -z-10 block md:hidden">
            <svg viewBox="0 0 100 24" preserveAspectRatio="none" className="w-full h-full drop-shadow-md">
              <path d="M0,0 L100,0 L105,14 Q2,26 0,8 Z" fill="#ffffff" />
              <path d="M0,0 L62,0 L45,9 Q20,23 -7,12 Z" fill="#0B132B" />
              <path
                d="M0,14 Q40,24 105,14 L100,8"
                fill="none"
                stroke="#0B132B"
                strokeWidth="0.5"
                strokeDasharray="2.5 0.8"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </>
      )}

      {/* CUELLO PARA LA ALTERNA (dark) */}
      {isDark && (
        <>
          <div className="absolute top-0 left-0 w-full h-[130px] pointer-events-none -z-10 hidden md:block">
            <svg viewBox="0 0 100 18" preserveAspectRatio="none" className="w-full h-full drop-shadow-md">
              <path d="M0,0 L100,0 L100,5 L75,18 L0,12 Z" fill="#0B132B" />
              <path
                d="M0,12 L75,18 L100,5"
                fill="none"
                stroke="#0B132B"
                strokeWidth="0.6"
                strokeDasharray="1.5 1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="absolute top-0 left-0 w-full h-[100px] pointer-events-none -z-10 block md:hidden">
            <svg viewBox="0 0 100 22" preserveAspectRatio="none" className="w-full h-full drop-shadow-md">
              <path d="M0,0 L100,0 L100,10 L72,20 L0,14 Z" fill="#0B132B" />
              <path
                d="M0,14 L72,20 L100,10"
                fill="none"
                stroke="#0B132B"
                strokeWidth="0.5"
                strokeDasharray="1.5 1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </>
      )}
      {/* CUELLO GRUESO Y AMPLIO PARA LA TERCERA / 125 AÑOS (third) */}
      {isThird && (
        <>
          {/* Versión Escritorio (md+) */}
          <div className="absolute top-0 left-0 w-full h-[175px] pointer-events-none -z-10 hidden md:block">
            <svg viewBox="0 0 1000 175" preserveAspectRatio="none" className="w-full h-full drop-shadow-xl">
              {/* Hombros blancos en los extremos exteriores */}
              <path d="M0,0 L1000,0 L1000,90 L880,122 L120,122 L0,90 Z" fill="#F8FAFC" />

              {/* Líneas paralelas en dorado y azul marino en ambos extremos */}
              <path d="M0,74 L145,102" stroke="#B59F76" strokeWidth="4.5" fill="none" />
              <path d="M0,83 L145,111" stroke="#0B132B" strokeWidth="5.5" fill="none" />
              <path d="M1000,74 L855,102" stroke="#B59F76" strokeWidth="4.5" fill="none" />
              <path d="M1000,83 L855,111" stroke="#0B132B" strokeWidth="5.5" fill="none" />

              {/* Base azul marino del pecho */}
              <path d="M0,89 L140,117 L860,117 L1000,89 L1000,130 Q500,172 0,130 Z" fill="#0B1A3A" />

              {/* Interior oscuro amplio del cuello */}
              <path d="M105,0 L895,0 C860,76 695,116 500,124 C305,116 140,76 105,0 Z" fill="#0A1633" />

              {/* Solapa izquierda gruesa cruzada en V */}
              <path
                d="M64,0 L132,0 C168,78 345,114 542,132 L494,158 C288,136 104,90 64,0 Z"
                fill="#162B5B"
                stroke="#071026"
                strokeWidth="2"
              />

              {/* Solapa derecha gruesa cruzada sobre la izquierda */}
              <path
                d="M936,0 L868,0 C832,78 655,114 458,132 L506,158 C712,136 896,90 936,0 Z"
                fill="#1B336B"
                stroke="#071026"
                strokeWidth="2"
              />
            </svg>

            {/* Lema rojo ubicado limpio debajo de los enlaces */}
            <div className="absolute top-[64px] left-1/2 -translate-x-1/2 text-center leading-[1.15] select-none">
              <p className="text-[10px] font-black tracking-[0.14em] text-[#E11D48] uppercase">
                EL PERÚ ES ALIANZA LIMA
              </p>
              <p className="text-[8px] font-black text-[#E11D48]">Y</p>
              <p className="text-[10px] font-black tracking-[0.14em] text-[#E11D48] uppercase">
                ALIANZA LIMA ES EL PERÚ
              </p>
            </div>
          </div>

          {/* Versión Móvil (< md) */}
          <div className="absolute top-0 left-0 w-full h-[124px] pointer-events-none -z-10 block md:hidden">
            <svg viewBox="0 0 400 124" preserveAspectRatio="none" className="w-full h-full drop-shadow-md">
              {/* Hombros blancos laterales */}
              <path d="M0,0 L400,0 L400,68 L355,90 L45,90 L0,68 Z" fill="#F8FAFC" />

              {/* Líneas doradas y azul marino en los bordes */}
              <path d="M0,56 L55,78" stroke="#B59F76" strokeWidth="3" fill="none" />
              <path d="M0,62 L55,84" stroke="#0B132B" strokeWidth="4" fill="none" />
              <path d="M400,56 L345,78" stroke="#B59F76" strokeWidth="3" fill="none" />
              <path d="M400,62 L345,84" stroke="#0B132B" strokeWidth="4" fill="none" />

              {/* Pecho azul marino */}
              <path d="M0,67 L52,88 L348,88 L400,67 L400,98 Q200,122 0,98 Z" fill="#0B1A3A" />

              {/* Interior amplio del cuello */}
              <path d="M40,0 L360,0 C342,56 276,84 200,90 C124,84 58,56 40,0 Z" fill="#0A1633" />

              {/* Solapa izquierda gruesa */}
              <path
                d="M16,0 L56,0 C74,56 142,84 222,94 L196,112 C110,98 38,64 16,0 Z"
                fill="#162B5B"
                stroke="#071026"
                strokeWidth="1.5"
              />

              {/* Solapa derecha gruesa */}
              <path
                d="M384,0 L344,0 C326,56 258,84 178,94 L204,112 C290,98 362,64 384,0 Z"
                fill="#1B336B"
                stroke="#071026"
                strokeWidth="1.5"
              />
            </svg>
          </div>
        </>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center py-3 sm:py-4 relative z-10">
        {/* Logo */}
        <Link
          href="/"
          className="font-black text-xl sm:text-2xl tracking-tighter transition-colors text-white"
        >
          ALIANZA
          <span className={isDark || isLight ? 'text-blue-400' : 'text-[#D4AF37]'}>LIMA</span>
        </Link>

        {/* Enlaces */}
        <nav className="hidden md:flex gap-8 items-center">
          {['Historia', 'Palmarés', 'El Escudo'].map((item) => (
            <Link
              key={item}
              href={`#${item.toLowerCase().replace(' ', '')}`}
              className={`transition-colors text-sm font-semibold uppercase tracking-wider ${
                isDark
                  ? 'text-gray-300 hover:text-white'
                  : isLight
                  ? 'text-[#0B132B] hover:text-red-600'
                  : 'text-white drop-shadow-sm hover:text-amber-300'
              }`}
            >
              {item}
            </Link>
          ))}
        </nav>

        <div className="flex gap-2 sm:gap-4 items-center">
          <button
            onClick={toggleTheme}
            className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-full font-bold text-xs sm:text-sm transition-all border-2 min-h-[36px] sm:min-h-[40px] flex items-center justify-center ${
              isDark
                ? 'border-blue-500 text-blue-400 hover:bg-blue-500 hover:text-white'
                : isLight
                ? 'border-[#0B132B] text-[#0B132B] hover:bg-[#0B132B] hover:text-white bg-white/50 backdrop-blur-sm'
                : 'border-amber-400/80 text-white hover:bg-amber-400 hover:text-[#0B132B] bg-[#0B1A3A]/70 backdrop-blur-sm'
            }`}
          >
            {isDark ? 'Oscuro' : isLight ? 'Claro' : 'Tercero'}
          </button>

          <Link
            href="#tienda"
            className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-full font-bold text-sm transition-colors hidden sm:block shadow-lg shadow-red-500/30"
          >
            Tienda Oficial
          </Link>
        </div>
      </div>
    </motion.header>
  );
}
