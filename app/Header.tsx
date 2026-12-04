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
      // IMPORTANTE: Quitamos el bg-[#0B132B] cuando isDark para que el SVG sea el que pinte el fondo
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolled 
          ? (isDark ? 'bg-transparent' : 
             isLight ? 'bg-white/90 backdrop-blur-md shadow-md' : 
             'bg-[#0A0F1C]/90 backdrop-blur-md shadow-lg') 
          : (isDark ? 'bg-transparent' : 
             isLight ? 'bg-white' : 
             'bg-[#0A0F1C]')
      }`}
    >
      {/* CUELLO PARA LA TITULAR (light) */}
      {isLight && (
        <>
          {/* Versión Escritorio (md+) */}
          <div className="absolute top-0 left-0 w-full h-[110px] pointer-events-none -z-10 hidden md:block">
            <svg viewBox="0 0 100 18" preserveAspectRatio="none" className="w-full h-full drop-shadow-md">
              <path d="M0,0 L100,0 L110,10 Q27,25 0,10 Z" fill="#ffffff" />
              <path d="M0,0 L59,0 L47,6 Q20,25 -18,6 Z" fill="#0B132B" />
              <path d="M1,9 Q26,26 110,10 L100,40" fill="none" stroke="#0B132B" strokeWidth="0.6" strokeDasharray="2.5 0.8" strokeLinecap="round" />
            </svg>
          </div>
          {/* Versión Móvil (< md) */}
          <div className="absolute top-0 left-0 w-full h-[90px] pointer-events-none -z-10 block md:hidden">
            <svg viewBox="0 0 100 24" preserveAspectRatio="none" className="w-full h-full drop-shadow-md">
              <path d="M0,0 L100,0 L105,14 Q2,26 0,8 Z" fill="#ffffff" />
              <path d="M0,0 L62,0 L45,9 Q20,23 -7,12 Z" fill="#0B132B" />
              <path d="M0,14 Q40,24 105,14 L100,8" fill="none" stroke="#0B132B" strokeWidth="0.5" strokeDasharray="2.5 0.8" strokeLinecap="round" />
            </svg>
          </div>
        </>
      )}

      {/* CUELLO PARA LA ALTERNA (dark) */}
      {isDark && (
        <>
          {/* Versión Escritorio (md+) */}
          <div className="absolute top-0 left-0 w-full h-[130px] pointer-events-none -z-10 hidden md:block">
            <svg viewBox="0 0 100 18" preserveAspectRatio="none" className="w-full h-full drop-shadow-md">
              <path 
                d="M0,0 L100,0 L100,5 L75,18 L0,12 Z" 
                fill="#0B132B" 
              />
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
          {/* Versión Móvil (< md) */}
          <div className="absolute top-0 left-0 w-full h-[100px] pointer-events-none -z-10 block md:hidden">
            <svg viewBox="0 0 100 22" preserveAspectRatio="none" className="w-full h-full drop-shadow-md">
              <path 
                d="M0,0 L100,0 L100,10 L72,20 L0,14 Z" 
                fill="#0B132B" 
              />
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center py-3 sm:py-4 relative z-10">
        
        {/* Logo */}
        <Link href="/" className={`font-black text-xl sm:text-2xl tracking-tighter transition-colors ${
          isDark ? 'text-white' : 
          isLight ? 'text-white' : 
          'text-blue-200'
        }`}>
          ALIANZA<span className={isDark || isLight ? 'text-blue-400' : 'text-red-600'}>LIMA</span>
        </Link>

        {/* Enlaces */}
        <nav className="hidden md:flex gap-8 items-center">
          {['Historia', 'Palmarés', 'El Escudo'].map((item) => (
            <Link 
              key={item}
              href={`#${item.toLowerCase().replace(' ', '')}`} 
              className={`transition-colors text-sm font-semibold uppercase tracking-wider ${
                isDark ? 'text-gray-300 hover:text-white' : 
                isLight ? 'text-[#0B132B] hover:text-red-600' : 
                'text-blue-200 hover:text-white'
              }`}
            >
              {item}
            </Link>
          ))}
        </nav>
         
        <div className="flex gap-2 sm:gap-4 items-center">
          <button onClick={toggleTheme} className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-full font-bold text-xs sm:text-sm transition-all border-2 min-h-[36px] sm:min-h-[40px] flex items-center justify-center ${
            isDark ? 'border-blue-500 text-blue-400 hover:bg-blue-500 hover:text-white' : 
            isLight ? 'border-[#0B132B] text-[#0B132B] hover:bg-[#0B132B] hover:text-white bg-white/50 backdrop-blur-sm' : 
            'border-blue-300 text-blue-200 hover:bg-blue-900 hover:text-white'
          }`}>
            {isDark ? 'Oscuro' : isLight ? 'Claro' : 'Tercero'}
          </button>

          <Link href="#tienda" className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-full font-bold text-sm transition-colors hidden sm:block shadow-lg shadow-red-500/30">
            Tienda Oficial
          </Link>
        </div>
      </div>
    </motion.header>
  );
}