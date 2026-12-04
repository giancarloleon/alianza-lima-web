'use client';

import { useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { useTheme, type Theme } from './context/ThemeContext';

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
    detalle: 'Negro y dorado',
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
    <div className="fixed bottom-4 right-4 z-[100] md:bottom-8 md:right-8">
      {/* =========================================================
          1. VISTA MÓVIL: Solo camiseta flotando -> desliza a la izquierda
         ========================================================= */}
      <div className="flex items-center flex-row-reverse gap-3 md:hidden">
        {/* Botón principal flotante con la camiseta activa */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={() => setAbiertoMovil((prev) => !prev)}
          aria-expanded={abiertoMovil}
          aria-label={`Camiseta actual: ${actual.nombre}. Toca para cambiar`}
          className="relative z-10 h-14 w-14 rounded-full bg-white shadow-[0_8px_25px_rgba(0,0,0,0.35)] ring-4 ring-red-600 focus:outline-none"
        >
          <span
            className="absolute inset-0 overflow-hidden rounded-full"
            style={{ background: actual.swatch }}
          >
            {!rotas[actual.id] && (
              <Image
                src={actual.img}
                alt={actual.nombre}
                fill
                sizes="56px"
                className="bg-gray-50 object-contain p-1.5"
                onError={() => setRotas((prev) => ({ ...prev, [actual.id]: true }))}
              />
            )}
          </span>
        </motion.button>

        {/* Las otras 2 camisetas deslizándose hacia la izquierda al abrir */}
        <AnimatePresence>
          {abiertoMovil && (
            <motion.div
              role="radiogroup"
              aria-label="Seleccionar otra camiseta"
              initial={{ opacity: 0, x: 24, scale: 0.85 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.85 }}
              transition={{ type: 'spring', stiffness: 360, damping: 26 }}
              className="flex items-center gap-2.5 rounded-full border border-black/10 bg-white/90 px-2.5 py-1.5 shadow-2xl backdrop-blur-xl"
            >
              {otrasCamisetas.map((c, idx) => (
                <motion.button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={false}
                  aria-label={`${c.nombre} (${c.detalle})`}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    setTheme(c.id);
                    setAbiertoMovil(false);
                  }}
                  className="relative h-12 w-12 rounded-full border border-black/15 shadow-md transition-transform hover:scale-105"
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
                        sizes="48px"
                        className="bg-gray-50 object-contain p-1"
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
          2. VISTA ESCRITORIO: Tarjeta completa original
         ========================================================= */}
      <motion.div
        layout
        className="hidden rounded-3xl border border-black/10 bg-white/85 p-4 shadow-2xl backdrop-blur-xl md:block"
      >
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs font-bold uppercase tracking-widest text-gray-600">
            Elige camiseta
          </p>
          <button
            type="button"
            onClick={() => setAbiertoDesktop((v) => !v)}
            aria-expanded={abiertoDesktop}
            aria-label={abiertoDesktop ? 'Minimizar selector de camisetas' : 'Abrir selector de camisetas'}
            className="grid h-6 w-6 place-items-center rounded-full text-gray-600 transition-colors hover:bg-black/5"
          >
            <svg
              viewBox="0 0 24 24"
              className={`h-4 w-4 transition-transform ${abiertoDesktop ? '' : 'rotate-180'}`}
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
              <div role="radiogroup" aria-label="Elegir camiseta" className="mt-3 flex gap-3">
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
                      onClick={() => setTheme(c.id)}
                      className={`relative h-14 w-14 rounded-full transition-all duration-300 ${
                        activa ? 'scale-110' : 'opacity-70 hover:scale-105 hover:opacity-100'
                      }`}
                    >
                      {activa && (
                        <motion.span
                          layoutId="selector-camiseta-activa"
                          className="absolute -inset-1 rounded-full ring-4 ring-red-600"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        />
                      )}
                      <span
                        className="absolute inset-0 overflow-hidden rounded-full border border-black/10"
                        style={{ background: c.swatch }}
                      >
                        {!rotas[c.id] && (
                          <Image
                            src={c.img}
                            alt=""
                            fill
                            sizes="56px"
                            className="bg-gray-50 object-contain p-1"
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

        <p className="mt-2 text-center text-xs font-semibold text-gray-800" aria-live="polite">
          {actual.nombre} <span className="font-normal text-gray-500">· {actual.detalle}</span>
        </p>
      </motion.div>
    </div>
  );
}
