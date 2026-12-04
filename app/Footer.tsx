'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import SeparadorDiagonal from './SeparadorDiagonal';
import { ANIOS_HISTORIA, FUNDACION } from './datos/club';

const enlaces = [
  { href: '/#historia', texto: 'Historia' },
  { href: '/#palmarés', texto: 'Palmarés' },
  { href: '/#estadio', texto: 'Estadio' },
  { href: '/#elescudo', texto: 'El Escudo' },
  { href: '/barrio', texto: 'El Barrio de Matute' },
  { href: '/murales', texto: 'Paseo 3D por Matute' },
  { href: '/leyendas', texto: 'Las leyendas' },
  { href: '/fokker', texto: "Homenaje a los Potrillos '87" },
  { href: '/camiseta', texto: 'Arma tu camiseta' },
];

// TODO(contenido): agregar `url` real a cada red. Mientras no haya URL,
// se muestra el icono sin enlace (no se dejan enlaces falsos con href="#").
const redes: { nombre: string; url?: string; icono: ReactNode }[] = [
  {
    nombre: 'Facebook',
    icono: (
      <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v6h4v-6h3l1-4h-4V8z" fill="currentColor" />
    ),
  },
  {
    nombre: 'Instagram',
    icono: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
      </>
    ),
  },
  {
    nombre: 'X',
    icono: (
      <path
        d="M4 4l16 16M20 4L4 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    ),
  },
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-night-deep pt-24 font-body text-night-ink">
      <SeparadorDiagonal color="night" lado="der" />

      {/* Línea de acento superior */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 z-20 h-[3px] bg-gradient-to-r from-transparent via-accent-n to-transparent"
      />

      {/* Marca de agua gigante */}
      <span
        aria-hidden
        className="texto-contorno pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 select-none whitespace-nowrap font-display text-[19vw] font-extrabold uppercase leading-none [--contorno:var(--night-line)]"
      >
        Alianza Lima
      </span>

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-12 px-6 pb-24 md:grid-cols-12 lg:px-8">
        {/* Marca */}
        <div className="md:col-span-5">
          <h3 className="font-display text-5xl font-extrabold uppercase leading-none tracking-wide">
            Alianza<span className="text-accent-n">Lima</span>
          </h3>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-night-muted">
            Fundado como {FUNDACION.nombreInicial} el {FUNDACION.fecha}, en la {FUNDACION.lugar}.
          </p>
          {/* Al pulsarlo se celebra (ver componentes/wow/HuevoDePascua) */}
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event('alianza:celebrar'))}
            title="¡Celebra con la hinchada!"
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-night-line px-4 py-1.5 font-display text-sm font-semibold uppercase tracking-[0.25em] text-sec-n transition-colors hover:border-sec-n hover:bg-night-card"
          >
            <span aria-hidden className="inline-block transition-transform duration-500 hover:rotate-[360deg]">★</span>
            {ANIOS_HISTORIA} años de historia
          </button>
        </div>

        {/* Enlaces */}
        <nav aria-label="Enlaces rápidos" className="md:col-span-3">
          <h4 className="mb-4 font-display text-lg font-bold uppercase tracking-[0.2em] text-sec-n">
            Enlaces Rápidos
          </h4>
          <ul className="flex flex-col gap-2.5">
            {enlaces.map((e) => (
              <li key={e.href}>
                <Link
                  href={e.href}
                  className="group inline-flex items-center gap-2 text-sm text-night-muted transition-colors hover:text-night-ink"
                >
                  <span className="h-px w-3 bg-accent-n transition-all duration-300 group-hover:w-6" />
                  {e.texto}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Redes */}
        <div className="md:col-span-4">
          <h4 className="mb-4 font-display text-lg font-bold uppercase tracking-[0.2em] text-sec-n">
            Síguenos
          </h4>
          <div className="flex gap-3">
            {redes.map((r) => {
              const icono = (
                <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
                  {r.icono}
                </svg>
              );
              return r.url ? (
                <a
                  key={r.nombre}
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${r.nombre} (se abre en una pestaña nueva)`}
                  className="vidrio-noche grid h-11 w-11 place-items-center rounded-full text-night-ink transition-all duration-300 hover:-translate-y-1 hover:border-accent-n hover:bg-accent-n hover:text-night-deep"
                >
                  {icono}
                </a>
              ) : (
                <span
                  key={r.nombre}
                  title={`${r.nombre}: próximamente`}
                  className="vidrio-noche grid h-11 w-11 place-items-center rounded-full text-night-muted opacity-60"
                >
                  {icono}
                  <span className="sr-only">{r.nombre} (próximamente)</span>
                </span>
              );
            })}
          </div>

          <a
            href="#contenido"
            className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-night-muted transition-colors hover:text-night-ink"
          >
            Volver arriba <span aria-hidden>↑</span>
          </a>
        </div>
      </div>

      <div className="relative border-t border-night-line px-6 py-6 text-center text-xs text-night-muted lg:px-8">
        © 2026 Club Alianza Lima. Proyecto de portafolio · Sitio no oficial.
      </div>
    </footer>
  );
}
