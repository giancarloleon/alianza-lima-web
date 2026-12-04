'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { useTheme, origenDe, TEMAS, type Theme } from './context/ThemeContext';

// Navegación: anclas de la portada (deben coincidir con los id de cada
// <section>) + páginas internas.
type ItemNav = { id: string; texto: string; tipo: 'ancla' | 'pagina'; destacado?: boolean };
export const SECCIONES: ItemNav[] = [
  { id: 'historia', texto: 'Historia', tipo: 'ancla' },
  { id: 'palmarés', texto: 'Palmarés', tipo: 'ancla' },
  { id: 'estadio', texto: 'Estadio', tipo: 'ancla' },
  { id: 'elescudo', texto: 'Escudo', tipo: 'ancla' },
  { id: 'barrio', texto: 'El Barrio', tipo: 'pagina' },
  { id: 'murales', texto: 'Paseo 3D', tipo: 'pagina' },
  { id: 'leyendas', texto: 'Leyendas', tipo: 'pagina' },
  { id: 'fokker', texto: "Potrillos '87", tipo: 'pagina' },
  { id: 'camiseta', texto: 'Tu camiseta', tipo: 'pagina', destacado: true },
];

const MUESTRAS: Record<Theme, string> = {
  light: 'linear-gradient(90deg,#fff 0 33%,#0B132B 33% 66%,#fff 66% 100%)',
  dark: 'linear-gradient(90deg,#fff 0 28%,#0B132B 28% 72%,#fff 72% 100%)',
  third: 'linear-gradient(135deg,#0C0C10 0 55%,#D4AF37 55% 100%)',
};

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [seccionActiva, setSeccionActiva] = useState<string | null>(null);
  const { theme, siguienteTema } = useTheme();
  const isDark = theme === 'dark';
  const isLight = theme === 'light';
  const isThird = theme === 'third';

  const ruta = usePathname();
  const enPortada = ruta === '/';
  const hrefDe = (s: ItemNav) =>
    s.tipo === 'pagina' ? `/${s.id}` : enPortada ? `#${s.id}` : `/#${s.id}`;
  const estaActivo = (s: ItemNav) =>
    s.tipo === 'pagina' ? ruta.startsWith(`/${s.id}`) : enPortada && seccionActiva === s.id;

  const iTema = TEMAS.findIndex((t) => t.id === theme);
  const temaActual = TEMAS[iTema];
  const temaSiguiente = TEMAS[(iTema + 1) % TEMAS.length];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Scroll-spy: resalta en el menú la sección que está en pantalla.
  useEffect(() => {
    if (!enPortada) return;
    const elementos = SECCIONES.filter((s) => s.tipo === 'ancla').map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    const obs = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((e) => {
          if (e.isIntersecting) setSeccionActiva(e.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    elementos.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [enPortada]);

  // Al cambiar de página se cierra el menú móvil.
  useEffect(() => setMenuAbierto(false), [ruta]);

  // Cierra el menú móvil con Esc.
  useEffect(() => {
    if (!menuAbierto) return;
    const alPulsar = (e: KeyboardEvent) => e.key === 'Escape' && setMenuAbierto(false);
    window.addEventListener('keydown', alPulsar);
    return () => window.removeEventListener('keydown', alPulsar);
  }, [menuAbierto]);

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
          aria-label="Alianza Lima, volver al inicio"
        >
          ALIANZA
          <span className={isDark || isLight ? 'text-blue-400' : 'text-[#D4AF37]'}>LIMA</span>
        </Link>

        {/* Enlaces (escritorio) */}
        <nav aria-label="Secciones" className="hidden md:flex gap-4 lg:gap-6 xl:gap-8 items-center">
          {SECCIONES.map((s) => {
            const activa = estaActivo(s);
            if (s.destacado) {
              return (
                <Link
                  key={s.id}
                  href={hrefDe(s)}
                  aria-current={activa ? 'page' : undefined}
                  className="rounded-full bg-red-600 px-4 py-1.5 text-xs lg:text-sm font-bold uppercase tracking-wider text-white shadow-lg shadow-red-600/30 transition-colors hover:bg-red-700"
                >
                  {s.texto}
                </Link>
              );
            }
            return (
              <Link
                key={s.id}
                href={hrefDe(s)}
                aria-current={activa ? (s.tipo === 'pagina' ? 'page' : 'location') : undefined}
                className={`relative py-1 transition-colors text-xs lg:text-sm font-semibold whitespace-nowrap uppercase tracking-wider ${
                  isDark
                    ? activa ? 'text-white' : 'text-gray-300 hover:text-white'
                    : isLight
                    ? activa ? 'text-blue-700' : 'text-[#0B132B] hover:text-blue-700'
                    : activa ? 'text-amber-300' : 'text-white drop-shadow-sm hover:text-amber-300'
                }`}
              >
                {s.texto}
                {activa && (
                  <motion.span
                    layoutId="nav-activa"
                    className={`absolute -bottom-0.5 left-0 right-0 h-0.5 rounded-full ${
                      isThird ? 'bg-amber-300' : isLight ? 'bg-blue-700' : 'bg-blue-400'
                    }`}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex gap-2 sm:gap-3 items-center">
          {/* Control de 3 camisetas: cada clic pasa a la siguiente */}
          <button
            type="button"
            onClick={(e) => siguienteTema(origenDe(e.currentTarget))}
            aria-label={`Camiseta actual: ${temaActual.nombre}. Cambiar a ${temaSiguiente.nombre}`}
            title={`Cambiar a ${temaSiguiente.nombre}`}
            className={`group px-3 py-1.5 sm:px-4 sm:py-2 rounded-full font-bold text-xs sm:text-sm transition-all border-2 min-h-[40px] flex items-center gap-2 ${
              isDark
                ? 'border-blue-500 text-blue-300 hover:bg-blue-500 hover:text-white bg-[#0B132B]/60 backdrop-blur-sm'
                : isLight
                ? 'border-[#0B132B] text-[#0B132B] hover:bg-[#0B132B] hover:text-white bg-white/60 backdrop-blur-sm'
                : 'border-amber-400/80 text-white hover:bg-amber-400 hover:text-[#0B132B] bg-[#0B1A3A]/70 backdrop-blur-sm'
            }`}
          >
            <span
              aria-hidden
              className="h-4 w-4 rounded-full ring-1 ring-current/40 transition-transform duration-500 group-hover:rotate-180"
              style={{ background: MUESTRAS[theme] }}
            />
            <span className="hidden sm:inline">{temaActual.nombre}</span>
          </button>

          {/* Menú móvil */}
          <button
            type="button"
            onClick={() => setMenuAbierto((v) => !v)}
            aria-expanded={menuAbierto}
            aria-controls="menu-movil"
            aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
            className={`md:hidden grid h-10 w-10 place-items-center rounded-full border-2 backdrop-blur-sm ${
              isLight ? 'border-[#0B132B] text-[#0B132B] bg-white/60' : 'border-white/40 text-white bg-[#0B132B]/60'
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
              {menuAbierto ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h10" />}
            </svg>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuAbierto && (
          <motion.nav
            id="menu-movil"
            aria-label="Secciones"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="md:hidden relative z-10 mx-4 mt-1 rounded-2xl border border-white/15 bg-[#060b1d]/95 p-2 shadow-2xl backdrop-blur-xl"
          >
            <ul className="flex flex-col">
              {SECCIONES.map((s, i) => (
                <motion.li
                  key={s.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.03 * i }}
                >
                  <Link
                    href={hrefDe(s)}
                    onClick={() => setMenuAbierto(false)}
                    aria-current={estaActivo(s) ? (s.tipo === 'pagina' ? 'page' : 'location') : undefined}
                    className={`flex min-h-[48px] items-center justify-between rounded-xl px-4 font-display text-xl font-bold uppercase tracking-wider transition-colors hover:bg-white/10 ${
                      estaActivo(s) ? 'text-[var(--accent-n)]' : s.destacado ? 'text-red-400' : 'text-white'
                    }`}
                  >
                    {s.texto}
                    <span aria-hidden className="text-sm opacity-50">0{i + 1}</span>
                  </Link>
                </motion.li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
