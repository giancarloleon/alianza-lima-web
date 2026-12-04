'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState, type PointerEvent as PunteroReact } from 'react';
import ModalBase from '../ModalBase';
import { ORDEN_RECORRIDO, SALAS, muralPorId } from '../datos/barrio';
import { CLASE_FUENTE, VARIABLES_FUENTES } from './fuentes';
import { VistaMural, esDibujo } from './murales';

// Visor de un mural: imagen completa con lupa (clic para acercar y mover el
// cursor para recorrerla), ficha al costado, ← → para cambiar de mural y
// deslizar en el celular.

const salaDe = (id: string) => SALAS.find((s) => s.piezas.some((p) => p.tipo === 'mural' && p.id === id))!;

type Props = { id: string | null; onCambiar: (id: string | null) => void };

export default function VisorMural({ id, onCambiar }: Props) {
  const [zoom, setZoom] = useState(false);
  const [origen, setOrigen] = useState({ x: 50, y: 50 });
  const toque = useRef<number | null>(null);
  const deslizo = useRef(false);

  const i = id ? ORDEN_RECORRIDO.indexOf(id) : -1;
  const total = ORDEN_RECORRIDO.length;
  const ir = (paso: number) => {
    if (i < 0) return;
    setZoom(false);
    onCambiar(ORDEN_RECORRIDO[(i + paso + total) % total]);
  };
  const irRef = useRef(ir);
  useEffect(() => {
    irRef.current = ir;
  });

  useEffect(() => {
    if (!id) return;
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') irRef.current(1);
      if (e.key === 'ArrowLeft') irRef.current(-1);
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [id]);

  const m = id ? muralPorId(id) : null;
  const sala = id ? salaDe(id) : null;
  const siguiente = i >= 0 ? muralPorId(ORDEN_RECORRIDO[(i + 1) % total]) : null;

  const moverLupa = (e: PunteroReact<HTMLDivElement>) => {
    if (!zoom || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    setOrigen({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };

  return (
    <ModalBase
      abierto={!!id}
      onCerrar={() => {
        setZoom(false);
        onCambiar(null);
      }}
      etiqueta={m ? `Mural: ${m.titulo}` : 'Mural'}
      ancho="max-w-7xl"
    >
      {m && sala && (
        <div className={`grid lg:grid-cols-[minmax(0,1fr)_340px] ${VARIABLES_FUENTES}`} style={{ ['--sala' as string]: sala.color }}>
          {/* Imagen */}
          <div
            className={`relative h-[52vh] touch-pan-y overflow-hidden bg-black sm:h-[60vh] lg:h-[86vh] ${zoom ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
            onClick={(e) => {
              if (deslizo.current) {
                deslizo.current = false;
                return;
              }
              const r = e.currentTarget.getBoundingClientRect();
              setOrigen({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
              setZoom((z) => !z);
            }}
            onPointerMove={moverLupa}
            onPointerDown={(e) => {
              if (e.pointerType !== 'mouse') toque.current = e.clientX;
            }}
            onPointerUp={(e) => {
              if (toque.current === null) return;
              const dx = e.clientX - toque.current;
              toque.current = null;
              if (Math.abs(dx) > 50 && !zoom) {
                deslizo.current = true;
                ir(dx < 0 ? 1 : -1);
              }
            }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={m.id}
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="absolute inset-0"
              >
                <VistaMural
                  mural={m}
                  animar
                  ajuste="contener"
                  sizes="(min-width: 1024px) 75vw, 100vw"
                  priority
                  className="transition-transform duration-300 ease-out"
                  style={{ transform: `scale(${zoom ? 2.4 : 1})`, transformOrigin: `${origen.x}% ${origen.y}%` }}
                />
              </motion.div>
            </AnimatePresence>

            {(['anterior', 'siguiente'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  ir(d === 'anterior' ? -1 : 1);
                }}
                aria-label={d === 'anterior' ? 'Mural anterior' : 'Mural siguiente'}
                className={`absolute top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-black/55 text-xl text-white backdrop-blur transition-colors hover:bg-[var(--sala)] hover:text-black ${
                  d === 'anterior' ? 'left-3' : 'right-3'
                }`}
              >
                <span aria-hidden>{d === 'anterior' ? '←' : '→'}</span>
              </button>
            ))}

            <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-[0.65rem] uppercase tracking-[0.25em] text-white/70">
              {zoom ? 'Mueve el cursor · clic para alejar' : 'Clic para acercar'}
            </p>
          </div>

          {/* Ficha */}
          <aside className="flex flex-col gap-5 border-t border-night-line p-6 lg:border-l lg:border-t-0 lg:p-8 lg:pt-16">
            <p className="flex items-center gap-3 text-[0.7rem] uppercase tracking-[0.3em] text-night-muted">
              <span className="rounded-sm bg-[var(--sala)] px-2 py-1 font-[family-name:var(--f-plantilla)] text-black">
                Sala {sala.numero}
              </span>
              {sala.nombre}
            </p>

            <AnimatePresence mode="wait">
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col gap-4"
              >
                <h2 className={`text-4xl leading-[1.05] text-white ${CLASE_FUENTE[sala.fuente]}`}>{m.titulo}</h2>
                <p className="font-[family-name:var(--f-brocha)] text-lg text-[var(--sala)]">{m.leyenda}</p>
                <p className="font-body text-sm leading-relaxed text-night-muted">{m.descripcion}</p>
                <dl className="grid gap-3 border-t border-night-line pt-4 text-sm">
                  <div>
                    <dt className="text-[0.65rem] uppercase tracking-[0.25em] text-night-muted">Dónde</dt>
                    <dd className="text-white">{m.lugar}</dd>
                  </div>
                  <div>
                    <dt className="text-[0.65rem] uppercase tracking-[0.25em] text-night-muted">Versión</dt>
                    <dd className="text-white">
                      {esDibujo(m.id) ? 'Ilustración animada, reinterpretada a partir del mural original' : 'Fotografía de la calle'}
                    </dd>
                  </div>
                  {m.firma && (
                    <div>
                      <dt className="text-[0.65rem] uppercase tracking-[0.25em] text-night-muted">Firma en el muro</dt>
                      <dd className="font-[family-name:var(--f-brocha)] text-white">{m.firma}</dd>
                    </div>
                  )}
                </dl>
              </motion.div>
            </AnimatePresence>

            <div className="mt-auto flex items-end justify-between gap-4 border-t border-night-line pt-4">
              <p className="font-[family-name:var(--f-plantilla)] text-3xl text-white">
                {String(i + 1).padStart(2, '0')}
                <span className="text-base text-night-muted"> / {total}</span>
              </p>
              {siguiente && (
                <button
                  type="button"
                  onClick={() => ir(1)}
                  className="group text-right text-xs text-night-muted transition-colors hover:text-white"
                >
                  <span className="block uppercase tracking-[0.25em]">Siguiente</span>
                  <span className="font-[family-name:var(--f-plantilla)] text-base uppercase text-white">
                    {siguiente.titulo} <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span>
                  </span>
                </button>
              )}
            </div>
            <p className="hidden text-[0.65rem] uppercase tracking-[0.25em] text-night-muted/70 lg:block">← → cambiar · Esc cerrar</p>
          </aside>
        </div>
      )}
    </ModalBase>
  );
}
