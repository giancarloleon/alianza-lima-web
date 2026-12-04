'use client';

import Link from 'next/link';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Fragment, useRef, useState, type CSSProperties } from 'react';
import { CANTICOS, ORDEN_RECORRIDO, SALAS, muralPorId, type Pieza, type Sala } from '../datos/barrio';
import LinternaHero, { Corona } from './LinternaHero';
import VisorMural from './VisorMural';
import TribunaCanta from './TribunaCanta';
import { CLASE_FUENTE } from './fuentes';
import { css } from './estilos';
import { VistaMural } from './murales';
import { useTactil } from './useTactil';

const conSala = (color: string) => ({ ['--sala' as string]: color }) as CSSProperties;

export default function BarrioMatute() {
  const [abierto, setAbierto] = useState<string | null>(null);

  return (
    <div className={`${css.pared} text-white`}>
      {/* una sola capa de textura de pared para toda la página (antes, un filtro por mural) */}
      <div aria-hidden className={`pointer-events-none fixed inset-0 z-[1] ${css.grano}`} />
      <LinternaHero />
      <Cinta />
      {SALAS.map((s) => (
        <Fragment key={s.id}>
          <SalaMurales sala={s} onAbrir={setAbierto} />
          {s.id === 'tribuna' && <TribunaCanta />}
        </Fragment>
      ))}
      <Cierre />
      <VisorMural id={abierto} onCambiar={setAbierto} />
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Cinta() {
  const lemas = ['Todas las sangres', 'La Victoria', '1901', 'Matute', 'Alegría y sentimiento popular', 'La fe de un pueblo'];
  const cantos = CANTICOS.map((c) => c.versos.join(' ').replace(/,$/, ''));
  const linea = (frases: string[]) => (
    <span className="flex shrink-0 items-center">
      {frases.map((f) => (
        <span key={f} className="flex items-center">
          <span className="px-6">{f}</span>
          <span aria-hidden className="text-[0.6em]">★</span>
        </span>
      ))}
    </span>
  );
  return (
    <div aria-hidden className="relative z-10 -mt-10 h-36 overflow-hidden md:h-44">
      <div
        className={`absolute left-[-5%] top-8 w-[110%] rotate-[2.5deg] bg-[#1e3fcc] py-3 font-[family-name:var(--f-plantilla)] text-2xl uppercase text-white/90 md:text-3xl ${css.bordeBrocha}`}
      >
        <div className={`flex w-max normal-case font-[family-name:var(--f-brocha)] ${css.cintaInversa}`}>
          {linea(cantos)}
          {linea(cantos)}
        </div>
      </div>
      <div
        className={`absolute left-[-5%] top-12 w-[110%] -rotate-[2deg] bg-[#f5c542] py-3 font-[family-name:var(--f-plantilla)] text-3xl uppercase text-[#0b0b0f] shadow-2xl md:text-4xl ${css.bordeBrocha}`}
      >
        <div className={`flex w-max ${css.cinta}`}>
          {linea(lemas)}
          {linea(lemas)}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function SalaMurales({ sala, onAbrir }: { sala: Sala; onAbrir: (id: string) => void }) {
  return (
    <section
      id={sala.id}
      aria-labelledby={`${sala.id}-titulo`}
      style={conSala(sala.color)}
      className="relative mx-auto max-w-7xl px-6 py-20 md:py-28"
    >
      <header className="relative mb-12 grid gap-8 md:mb-16 lg:grid-cols-12 lg:items-end">
        <span
          aria-hidden
          className="texto-contorno pointer-events-none absolute -top-16 right-0 select-none font-[family-name:var(--f-fileteado)] text-[9rem] leading-none text-white/10 [--contorno:rgba(255,255,255,0.12)] md:-top-24 md:text-[16rem]"
        >
          {sala.numero}
        </span>
        <div className="relative lg:col-span-7">
          <p className="mb-4 inline-flex items-center gap-3 font-[family-name:var(--f-plantilla)] text-sm uppercase tracking-[0.35em] text-[var(--sala)]">
            <span className="h-px w-10 bg-[var(--sala)]" />
            Sala {sala.numero} · {sala.calle}
          </p>
          <h2
            id={`${sala.id}-titulo`}
            className={`relative text-6xl leading-[0.95] text-[var(--sala)] md:text-8xl ${CLASE_FUENTE[sala.fuente]} ${
              sala.fuente === 'firma' ? css.dorado : ''
            }`}
            style={sala.fuente === 'firma' && sala.id !== 'fe' ? { filter: 'grayscale(1) brightness(1.4)' } : undefined}
          >
            {sala.nombre}
          </h2>
        </div>
        <p className="relative font-body text-base leading-relaxed text-white/70 md:text-lg lg:col-span-5">{sala.intro}</p>
      </header>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:gap-7 lg:grid-cols-6">
        {sala.piezas.map((p, i) =>
          p.tipo === 'mural' ? (
            <TarjetaMural key={p.id} pieza={p} sala={sala} onAbrir={onAbrir} />
          ) : (
            <Cita key={i} pieza={p} sala={sala} />
          )
        )}
      </div>
    </section>
  );
}

function TarjetaMural({
  pieza,
  sala,
  onAbrir,
}: {
  pieza: Extract<Pieza, { tipo: 'mural' }>;
  sala: Sala;
  onAbrir: (id: string) => void;
}) {
  const reducir = useReducedMotion();
  const [encima, setEncima] = useState(false);
  const tactil = useTactil();
  // Un solo detector, en la figura (que no está recortada): avisa al rodillo y al dibujo.
  const ref = useRef<HTMLElement>(null);
  const visto = useInView(ref, { once: true, margin: '-60px' });
  // En pantallas táctiles no hay cursor: el mural se mueve mientras está bien a la vista.
  const centrado = useInView(ref, { amount: 0.6 });
  const enMovimiento = encima || (tactil && centrado);
  const m = muralPorId(pieza.id);
  const vertical = m.alto > m.ancho;
  const numero = String(ORDEN_RECORRIDO.indexOf(m.id) + 1).padStart(2, '0');

  return (
    <motion.figure
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={visto ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={`${vertical ? 'sm:col-span-1' : 'sm:col-span-2'} ${pieza.columnas}`}
    >
      <button
        type="button"
        onClick={() => onAbrir(m.id)}
        onMouseEnter={() => setEncima(true)}
        onMouseLeave={() => setEncima(false)}
        onFocus={() => setEncima(true)}
        onBlur={() => setEncima(false)}
        aria-label={`Ver en grande: ${m.titulo}`}
        className={`group relative block w-full overflow-hidden rounded-[3px] bg-black shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/10 transition-shadow hover:ring-[var(--sala)] ${pieza.aspecto}`}
      >
        {/* el mural se "pinta" de izquierda a derecha como con un rodillo */}
        <motion.span
          className="absolute inset-0 block"
          initial={reducir ? false : { clipPath: 'inset(0 100% 0 0)' }}
          animate={visto ? { clipPath: 'inset(0 0% 0 0)' } : undefined}
          transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1], delay: 0.1 }}
        >
          <VistaMural
            mural={m}
            animar
            pintado={visto}
            moverse={enMovimiento}
            className={`transition-transform duration-[900ms] ease-out group-hover:scale-[1.04] ${pieza.foco ?? ''}`}
          />
        </motion.span>
        <span
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/0 to-black/0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
        />
        <span className="absolute left-3 top-3 rounded-sm bg-[var(--sala)] px-2 py-0.5 font-[family-name:var(--f-plantilla)] text-sm text-black">
          N.º {numero}
        </span>
        <span className="absolute right-3 top-3 flex items-center gap-1.5 rounded-sm bg-black/60 px-2 py-0.5 text-[0.6rem] uppercase tracking-[0.25em] text-white/80 backdrop-blur">
          <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${enMovimiento ? 'animate-pulse bg-[#ef4444]' : 'bg-white/40'}`} />
          Animado
        </span>
        <span
          aria-hidden
          className="absolute bottom-4 right-4 flex translate-y-3 items-center gap-2 font-[family-name:var(--f-plantilla)] text-sm uppercase tracking-[0.2em] text-white opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100"
        >
          Ver mural <span className="text-lg">↗</span>
        </span>
      </button>
      <figcaption className="mt-3 flex items-start justify-between gap-4 border-t border-white/10 pt-3">
        <div>
          <h3 className="font-[family-name:var(--f-plantilla)] text-xl uppercase leading-tight tracking-wide text-white md:text-2xl">
            {m.titulo}
          </h3>
          <p className="font-[family-name:var(--f-brocha)] text-sm text-[var(--sala)]">{m.leyenda}</p>
        </div>
        <p className="max-w-[45%] pt-1 text-right text-[0.7rem] uppercase leading-snug tracking-[0.15em] text-white/45">{m.lugar}</p>
      </figcaption>
    </motion.figure>
  );
}

function Cita({ pieza, sala }: { pieza: Extract<Pieza, { tipo: 'cita' }>; sala: Sala }) {
  return (
    <motion.blockquote
      initial={{ opacity: 0, scale: 0.94 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7 }}
      className={`relative flex min-h-[240px] flex-col justify-center overflow-hidden rounded-[3px] border border-white/10 bg-white/[0.03] p-8 sm:col-span-2 ${pieza.columnas}`}
    >
      {pieza.flecha ? (
        <div className={`mb-6 bg-[#1f7a3d] py-5 pl-[22%] pr-6 shadow-xl ${css.flecha}`}>
          <p className="font-[family-name:var(--f-plantilla)] text-5xl uppercase tracking-wide text-[#f8e27a]">{pieza.texto}</p>
        </div>
      ) : pieza.letra ? (
        <p className="relative font-[family-name:var(--f-brocha)] text-[1.35rem] leading-[1.22] text-white sm:text-[1.7rem] lg:text-[1.55rem] xl:text-[1.85rem]">
          {pieza.letra.map((verso, i) => {
            const clave = verso.replace(/[.,]$/, '') === pieza.texto;
            return (
              <motion.span
                key={i}
                className={`block ${clave ? 'my-2 -rotate-2 text-[1.35em] leading-none text-[var(--sala)] [text-shadow:3px_3px_0_#000]' : ''}`}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.45, delay: 0.25 + i * 0.18 }}
              >
                {verso}
              </motion.span>
            );
          })}
        </p>
      ) : (
        <>
          <span aria-hidden className="absolute -left-2 -top-10 font-[family-name:var(--f-fileteado)] text-[10rem] leading-none text-[var(--sala)] opacity-15">
            “
          </span>
          <p className={`relative text-3xl leading-tight text-white md:text-4xl ${CLASE_FUENTE[sala.fuente]}`}>{pieza.texto}</p>
        </>
      )}
      {pieza.firma && (
        <footer
          className={`relative mt-5 text-sm text-[var(--sala)] ${
            pieza.letra ? 'font-[family-name:var(--f-plantilla)] uppercase tracking-[0.35em]' : 'font-[family-name:var(--f-brocha)]'
          }`}
        >
          — {pieza.firma}
        </footer>
      )}
    </motion.blockquote>
  );
}

/* ------------------------------------------------------------------ */

const SALIDAS = [
  { href: '/murales', etiqueta: 'Experiencia 3D', titulo: 'Camina Matute de noche', texto: 'La calle de los murales, con farolas y sonido de barrio.' },
  { href: '/leyendas', etiqueta: 'Galería', titulo: 'Conoce a los ídolos', texto: 'Las historias detrás de las caras pintadas en las paredes.' },
  { href: '/fokker', etiqueta: 'En memoria', titulo: "Potrillos del '87", texto: 'El homenaje a los que partieron y la hermandad con Colo-Colo.' },
];

function Cierre() {
  return (
    <section aria-labelledby="cierre-titulo" className="relative overflow-hidden border-t border-white/10 px-6 py-24 md:py-32">
      <div className="mx-auto max-w-7xl text-center">
        <Corona className="mx-auto mb-4 h-14 w-auto" />
        <h2 id="cierre-titulo" className="leading-none">
          <span className={`block font-[family-name:var(--f-fileteado)] text-5xl md:text-7xl ${css.fileteado}`}>El barrio</span>
          <span className={`block -rotate-3 font-[family-name:var(--f-firma)] text-5xl md:text-7xl ${css.dorado}`}>sigue pintando</span>
        </h2>
        <p className="mx-auto mt-8 max-w-xl font-body text-white/65">
          Cada temporada aparecen muros nuevos en La Victoria. Mientras tanto, el recorrido sigue en otras calles de esta web.
        </p>

        <ul className="mt-14 grid gap-5 text-left md:grid-cols-3">
          {SALIDAS.map((s) => (
            <li key={s.href}>
              <Link
                href={s.href}
                className="group flex h-full flex-col rounded-[3px] border border-white/10 bg-white/[0.03] p-7 transition-colors hover:border-[#f5c542]/60 hover:bg-white/[0.06]"
              >
                <span className="text-[0.65rem] uppercase tracking-[0.3em] text-white/50">{s.etiqueta}</span>
                <span className="mt-2 font-[family-name:var(--f-plantilla)] text-3xl uppercase leading-none text-white">{s.titulo}</span>
                <span className="mt-3 font-body text-sm text-white/60">{s.texto}</span>
                <span className="mt-6 font-[family-name:var(--f-brocha)] text-[#f5c542]">
                  Seguir caminando <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1.5">→</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
