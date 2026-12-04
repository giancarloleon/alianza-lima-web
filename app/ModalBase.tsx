'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState, type KeyboardEvent as TeclaReact, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

// Modal accesible: portal a <body>, Esc para cerrar, bloqueo de scroll,
// foco atrapado y devuelto al elemento que lo abrió.
// Usa las variables de la camiseta activa (hereda de <html data-theme>).

type Props = {
  abierto: boolean;
  onCerrar: () => void;
  etiqueta: string;
  children: ReactNode;
  ancho?: string;
};

export default function ModalBase({
  abierto,
  onCerrar,
  etiqueta,
  children,
  ancho = 'max-w-3xl',
}: Props) {
  const [montado, setMontado] = useState(false);
  const botonCerrar = useRef<HTMLButtonElement>(null);
  const previo = useRef<HTMLElement | null>(null);
  const cerrarRef = useRef(onCerrar);

  useEffect(() => setMontado(true), []);
  useEffect(() => {
    cerrarRef.current = onCerrar;
  });

  useEffect(() => {
    if (!abierto) return;
    previo.current = document.activeElement as HTMLElement | null;
    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    botonCerrar.current?.focus();

    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cerrarRef.current();
    };
    window.addEventListener('keydown', alTeclear);

    return () => {
      window.removeEventListener('keydown', alTeclear);
      document.body.style.overflow = overflowPrevio;
      previo.current?.focus?.();
    };
  }, [abierto]);

  const atrapar = (e: TeclaReact<HTMLDivElement>) => {
    if (e.key !== 'Tab') return;
    const f = e.currentTarget.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
    );
    if (!f.length) return;
    const primero = f[0];
    const ultimo = f[f.length - 1];
    if (e.shiftKey && document.activeElement === primero) {
      e.preventDefault();
      ultimo.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault();
      primero.focus();
    }
  };

  if (!montado) return null;

  return createPortal(
    <AnimatePresence>
      {abierto && (
        <motion.div
          key="fondo"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onCerrar();
          }}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm md:p-6"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={etiqueta}
            onKeyDown={atrapar}
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className={`relative max-h-[92vh] w-full ${ancho} overflow-y-auto rounded-3xl border border-night-line bg-night font-body text-night-ink shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9)]`}
          >
            <button
              ref={botonCerrar}
              type="button"
              onClick={onCerrar}
              aria-label="Cerrar"
              className="absolute right-4 top-4 z-20 grid h-10 w-10 place-items-center rounded-full border border-night-line bg-night-deep/80 text-night-ink transition-colors hover:bg-accent-n hover:text-night-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-n"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
