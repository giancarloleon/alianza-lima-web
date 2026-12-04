'use client';

import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { useEffect, useReducer, useRef, useState } from 'react';
import { BARRA, CANTICOS } from '../datos/barrio';
import { Lienzo, Multitud, useUrl } from './murales/kit';

// "La tribuna canta": los cánticos aparecen palabra por palabra al ritmo del
// bombo (120 bpm). Solo corre mientras está en pantalla; con movimiento
// reducido se muestran completos y no cambian solos.

const PULSO_MS = 500;
const PAUSA_PULSOS = 6; // pulsos con el cántico completo antes de pasar al siguiente
const largo = (i: number) => CANTICOS[i].versos.join(' ').split(' ').length;

type Estado = { i: number; pulso: number };
type Accion = 'pulso' | { ir: number };
function reductor(s: Estado, a: Accion): Estado {
  if (a === 'pulso') {
    return s.pulso > largo(s.i) + PAUSA_PULSOS ? { i: (s.i + 1) % CANTICOS.length, pulso: 0 } : { ...s, pulso: s.pulso + 1 };
  }
  return { i: a.ir, pulso: 0 };
}

export default function TribunaCanta() {
  const ref = useRef<HTMLElement>(null);
  const enVista = useInView(ref, { amount: 0.35 });
  const reducir = useReducedMotion();
  const [pausa, setPausa] = useState(false);
  const [{ i, pulso }, despachar] = useReducer(reductor, { i: 0, pulso: 0 });
  const activo = enVista && !pausa && !reducir;

  useEffect(() => {
    if (!activo) return;
    const t = setInterval(() => despachar('pulso'), PULSO_MS);
    return () => clearInterval(t);
  }, [activo]);

  const c = CANTICOS[i];
  let n = 0;
  const versos = c.versos.map((v) => v.split(' ').map((w) => ({ w, idx: n++ })));

  return (
    <section
      ref={ref}
      aria-labelledby="canta-titulo"
      className="relative isolate overflow-hidden border-y border-white/10 bg-[#050608] px-6 pb-0 pt-20 md:pt-24"
    >
      {/* fondo: rayas de tribuna y resplandor de bengalas */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 opacity-[0.07] [background:repeating-linear-gradient(115deg,#fff_0_38px,transparent_38px_92px)]"
      />
      <motion.div
        aria-hidden
        className="absolute -left-40 top-10 -z-10 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(255,110,40,0.35),transparent_65%)]"
        animate={activo ? { opacity: [0.5, 1, 0.6, 0.9, 0.5] } : undefined}
        transition={{ duration: 2.4, repeat: Infinity }}
      />
      <motion.div
        aria-hidden
        className="absolute -right-40 top-40 -z-10 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(220,30,40,0.28),transparent_65%)]"
        animate={activo ? { opacity: [0.8, 0.4, 1, 0.5, 0.8] } : undefined}
        transition={{ duration: 2.9, repeat: Infinity }}
      />

      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="mb-2 font-[family-name:var(--f-plantilla)] text-sm uppercase tracking-[0.4em] text-[#3fbf6b]">
              {BARRA} · desde la tribuna
            </p>
            <h2 id="canta-titulo" className="font-[family-name:var(--f-brocha)] text-5xl text-white md:text-7xl">
              La tribuna canta
            </h2>
          </div>
          <Bombo pulso={pulso} activo={activo} pausa={pausa} onPausa={() => setPausa((p) => !p)} oculto={!!reducir} />
        </div>

        {/* el cántico */}
        <div className="relative mt-12 min-h-[15rem] md:min-h-[19rem]">
          <p className="sr-only" aria-live="polite">
            {c.versos.join(' ')}
          </p>
          <AnimatePresence mode="wait">
            <motion.blockquote
              key={c.id}
              aria-hidden
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30, filter: 'blur(6px)' }}
              transition={{ duration: 0.35 }}
              className="font-[family-name:var(--f-brocha)] text-[clamp(2.3rem,6.4vw,5.8rem)] leading-[1.08] text-white"
            >
              {versos.map((verso, vi) => (
                <span key={vi} className={`block ${vi % 2 ? 'pl-[6%]' : ''}`}>
                  {verso.map(({ w, idx }) => {
                    const visible = reducir || idx < pulso;
                    const fuerte = c.fuerte.includes(w);
                    return (
                      <motion.span
                        key={idx}
                        className="mr-[0.25em] inline-block"
                        initial={false}
                        animate={
                          visible
                            ? { opacity: 1, y: 0, scale: 1, rotate: fuerte ? -4 : 0 }
                            : { opacity: 0.07, y: 18, scale: 0.92, rotate: 0 }
                        }
                        transition={{ type: 'spring', stiffness: 520, damping: 17 }}
                        style={{
                          color: fuerte ? '#f5c542' : undefined,
                          textShadow: fuerte ? '0 0 28px rgba(245,197,66,0.45), 3px 3px 0 #000' : '3px 3px 0 #000',
                        }}
                      >
                        {w}
                      </motion.span>
                    );
                  })}
                </span>
              ))}
            </motion.blockquote>
          </AnimatePresence>
        </div>

        {/* elegir cántico */}
        <div role="group" aria-label="Elegir cántico" className="mt-8 flex flex-wrap gap-2">
          {CANTICOS.map((k, j) => (
            <button
              key={k.id}
              type="button"
              aria-pressed={j === i}
              onClick={() => despachar({ ir: j })}
              className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.15em] transition-colors ${
                j === i ? 'border-[#f5c542] bg-[#f5c542] text-black' : 'border-white/20 text-white/70 hover:border-white/60 hover:text-white'
              }`}
            >
              {k.versos[0].replace(/,$/, '')}…
            </button>
          ))}
        </div>
      </div>

      {/* la hinchada saltando */}
      <div aria-hidden className="pointer-events-none relative mx-auto -mb-2 mt-10 h-40 max-w-[1600px] md:h-56">
        <Lienzo ancho={1600} alto={260} fondo="transparent" titulo="" animar={activo} liviano>
          <Hinchada />
        </Lienzo>
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#08090e] to-transparent" />
      </div>
    </section>
  );
}

function Hinchada() {
  const url = useUrl();
  return (
    <>
      <Multitud x={-30} y={170} ancho={1680} filas={2} s={1.05} semilla={57} rayas={url('rayas')} bufanda="#1e3fcc" />
    </>
  );
}

function Bombo({
  pulso,
  activo,
  pausa,
  onPausa,
  oculto,
}: {
  pulso: number;
  activo: boolean;
  pausa: boolean;
  onPausa: () => void;
  oculto: boolean;
}) {
  if (oculto) return null;
  return (
    <div className="flex items-center gap-4">
      <div className="relative grid h-20 w-20 place-items-center" aria-hidden>
        {activo && (
          <motion.span
            key={`o${pulso}`}
            className="absolute inset-0 rounded-full border-2 border-[#f5c542]"
            initial={{ scale: 0.9, opacity: 0.8 }}
            animate={{ scale: 1.7, opacity: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        )}
        <motion.svg
          key={`b${pulso}`}
          viewBox="0 0 80 80"
          className="h-20 w-20"
          initial={activo ? { scale: 1.18 } : false}
          animate={{ scale: 1 }}
          transition={{ duration: 0.25 }}
        >
          <rect x="8" y="26" width="64" height="38" fill="#111" />
          {[14, 28, 42, 56].map((x) => (
            <path key={x} d={`M${x} 26 l10 38`} stroke="#e8e1d4" strokeWidth="4" />
          ))}
          <ellipse cx="40" cy="26" rx="32" ry="11" fill="#d8cdb5" stroke="#111" strokeWidth="4" />
          <ellipse cx="40" cy="64" rx="32" ry="10" fill="#111" />
        </motion.svg>
      </div>
      <button
        type="button"
        onClick={onPausa}
        aria-pressed={pausa}
        className="rounded-full border border-white/25 px-5 py-2.5 font-[family-name:var(--f-plantilla)] text-sm uppercase tracking-[0.2em] text-white transition-colors hover:bg-white hover:text-black"
      >
        {pausa ? 'Que siga el bombo' : 'Pausar'}
      </button>
    </div>
  );
}
