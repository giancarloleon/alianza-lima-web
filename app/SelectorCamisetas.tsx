'use client';

import { useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { useTheme, origenDe, type Theme } from './context/ThemeContext';

const camisetas: { id: Theme; nombre: string; detalle: string; img: string; swatch: string }[] = [
  {
    id: 'light',
    nombre: 'Principal',
    detalle: 'Blanquiazul',
    img: '/titular.webp',
    swatch: 'linear-gradient(90deg,#fff 0 33%,#0B132B 33% 66%,#fff 66% 100%)',
  },
  {
    id: 'dark',
    nombre: 'Alterna',
    detalle: 'Blanca y azul marino',
    img: '/alterna.webp',
    swatch: 'linear-gradient(90deg,#fff 0 28%,#0B132B 28% 72%,#fff 72% 100%)',
  },
  {
    id: 'third',
    nombre: 'Tercera',
    detalle: '125 Años',
    img: '/125.webp',
    swatch: 'linear-gradient(135deg,#0C0C10 0 55%,#D4AF37 55% 100%)',
  },
];

export default function SelectorCamisetas() {
  const { theme, setTheme } = useTheme();
  const [abiertoDesktop, setAbiertoDesktop] = useState(true);
  const [abiertoMovil, setAbiertoMovil] = useState(false);
  const [rotas, setRotas] = useState<Record<string, boolean>>({});

  const actual = camisetas.find((c) => c.id === theme) ?? camisetas[0];
  const otrasCamisetas = camisetas.filter((c) => c.id !== actual.id);

  return (
    <div className="fixed bottom-4 right-4 z-[100] md:bottom-6 md:right-6">
      {/* =========================================================
          1. VISTA MÓVIL: Burbuja transparente con ring dorado
         ========================================================= */}
      <div className="flex flex-row-reverse items-center gap-2.5 md:hidden">
        {/* Botón principal flotante compacto */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={() => setAbiertoMovil((prev) => !prev)}
          aria-expanded={abiertoMovil}
          aria-label={`Camiseta actual: ${actual.nombre}. Toca para cambiar`}
          className="relative z-10 h-11 w-11 rounded-full bg-[#06122E]/40 p-0.5 shadow-[0_8px_20px_rgba(0,0,0,0.35)] ring-2 ring-[#D4AF37] backdrop-blur-md focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#06122E]"
        >
          <span
            className="relative block h-full w-full overflow-hidden rounded-full"
            style={{ background: actual.swatch }}
          >
            {!rotas[actual.id] && (
              <Image
                src={actual.img}
                alt={actual.nombre}
                fill
                sizes="44px"
                className="bg-white/90 object-contain p-1"
                onError={() => setRotas((prev) => ({ ...prev, [actual.id]: true }))}
              />
            )}
          </span>
        </motion.button>

        {/* Las otras 2 camisetas deslizándose hacia la izquierda */}
        <AnimatePresence>
          {abiertoMovil && (
            <motion.div
              role="radiogroup"
              aria-label="Seleccionar otra camiseta"
              initial={{ opacity: 0, x: 20, scale: 0.88 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.88 }}
              transition={{ type: 'spring', stiffness: 360, damping: 26 }}
              className="flex items-center gap-2 rounded-full border border-white/20 bg-[#06122E]/40 px-2 py-1 shadow-xl backdrop-blur-md"
            >
              {otrasCamisetas.map((c, idx) => (
                <motion.button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={false}
                  aria-label={`${c.nombre} (${c.detalle})`}
                  initial={{ opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={(e) => {
                    setTheme(c.id, origenDe(e.currentTarget));
                    setAbiertoMovil(false);
                  }}
                  className="relative h-9 w-9 rounded-full border border-white/25 transition-transform hover:scale-105"
                >
                  <span
                    className="absolute inset-0 overflow-hidden rounded-full"
                    style={{ background: c.swatch }}
                  >
                    {!rotas[c.id] && (
                      <Image
                        src={c.img}
                        alt={c.nombre}
                        fill
                        sizes="36px"
                        className="bg-white/90 object-contain p-1"
                        onError={() => setRotas((prev) => ({ ...prev, [c.id]: true }))}
                      />
                    )}
                  </span>
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* =========================================================
          2. VISTA ESCRITORIO: Tarjeta transparente compacta
         ========================================================= */}
      <motion.div
        layout
        className="hidden rounded-2xl border border-white/20 bg-[#06122E]/35 px-3.5 py-2.5 shadow-[0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-md md:block"
      >
        <div className="flex items-center justify-between gap-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/85 drop-shadow-sm">
            Elige camiseta
          </p>
          <button
            type="button"
            onClick={() => setAbiertoDesktop((v) => !v)}
            aria-expanded={abiertoDesktop}
            aria-label={abiertoDesktop ? 'Minimizar selector de camisetas' : 'Abrir selector de camisetas'}
            className="grid h-5 w-5 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/15 hover:text-white"
          >
            <svg
              viewBox="0 0 24 24"
              className={`h-3.5 w-3.5 transition-transform ${abiertoDesktop ? '' : 'rotate-180'}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        </div>

        <AnimatePresence initial={false}>
          {abiertoDesktop && (
            <motion.div
              key="opciones"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              {/* Padding vertical extra (py-2 px-1) para que el ring dorado nunca se recorte */}
              <div role="radiogroup" aria-label="Elegir camiseta" className="flex items-center gap-3 px-1 py-2">
                {camisetas.map((c) => {
                  const activa = theme === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      role="radio"
                      aria-checked={activa}
                      aria-label={`${c.nombre} (${c.detalle})`}
                      title={`${c.nombre} · ${c.detalle}`}
                      onClick={(e) => setTheme(c.id, origenDe(e.currentTarget))}
                      className={`relative h-11 w-11 rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#06122E] ${
                        activa ? 'scale-105' : 'opacity-75 hover:scale-105 hover:opacity-100'
                      }`}
                    >
                      {activa && (
                        <motion.span
                          layoutId="selector-camiseta-activa"
                          className="absolute -inset-0.5 rounded-full ring-2 ring-[#D4AF37] shadow-[0_0_14px_rgba(212,175,55,0.55)]"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        />
                      )}
                      <span
                        className="absolute inset-0 overflow-hidden rounded-full border border-white/25"
                        style={{ background: c.swatch }}
                      >
                        {!rotas[c.id] && (
                          <Image
                            src={c.img}
                            alt=""
                            fill
                            sizes="44px"
                            className="bg-white/95 object-contain p-1"
                            onError={() => setRotas((prev) => ({ ...prev, [c.id]: true }))}
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="mt-0.5 text-center text-[11px] font-semibold text-white drop-shadow-sm" aria-live="polite">
          {actual.nombre} <span className="font-normal text-white/75">· {actual.detalle}</span>
        </p>
      </motion.div>
    </div>
  );
}
