import Link from 'next/link';
import SeparadorDiagonal from './SeparadorDiagonal';
import { ANIOS_HISTORIA, FUNDACION } from './datos/club';

const enlaces = [
  { href: '#historia', texto: 'Historia' },
  { href: '#palmarés', texto: 'Palmarés' },
  { href: '#leyendas', texto: 'Leyendas' },
  { href: '#estadio', texto: 'Estadio' },
  { href: '#elescudo', texto: 'El Escudo' },
];

const redes = [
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
          <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-night-line px-4 py-1.5 font-display text-sm font-semibold uppercase tracking-[0.25em] text-sec-n">
            ★ {ANIOS_HISTORIA} años de historia
          </p>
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
            {redes.map((r) => (
              <a
                key={r.nombre}
                href="#"
                aria-label={r.nombre}
                className="vidrio-noche grid h-11 w-11 place-items-center rounded-full text-night-ink transition-all duration-300 hover:-translate-y-1 hover:border-accent-n hover:bg-accent-n hover:text-night-deep"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
                  {r.icono}
                </svg>
              </a>
            ))}
          </div>

          <a
            href="#inicio"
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
