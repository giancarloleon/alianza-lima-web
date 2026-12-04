'use client';

import { useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { useTheme, type Theme } from './context/ThemeContext';

// Cada camiseta = un tema. Si la imagen no carga se ve el "swatch" de colores.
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
  const [abierto, setAbierto] = useState(true);
  const [rotas, setRotas] = useState<Record<string, boolean>>({});

  const actual = camisetas.find((c) => c.id === theme) ?? camisetas[0];

  return (
    <div className="fixed bottom-4 right-4 z-[100] md:bottom-8 md:right-8">
      <motion.div
        layout
        className="rounded-3xl border border-black/10 bg-white/85 p-3 shadow-2xl backdrop-blur-xl md:p-4"
      >
        <div className="flex items-center justify-between gap-4">
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-600 md:text-xs">
            Elige camiseta
          </p>
          <button
            type="button"
            onClick={() => setAbierto((v) => !v)}
            aria-expanded={abierto}
            aria-label={abierto ? 'Minimizar selector de camisetas' : 'Abrir selector de camisetas'}
            className="grid h-6 w-6 place-items-center rounded-full text-gray-600 transition-colors hover:bg-black/5"
          >
            <svg
              viewBox="0 0 24 24"
              className={`h-4 w-4 transition-transform ${abierto ? '' : 'rotate-180'}`}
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
          {abierto && (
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
                      className={`relative h-12 w-12 rounded-full transition-all duration-300 md:h-14 md:w-14 ${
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
