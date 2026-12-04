import { TITULOS_NACIONALES, TOTAL_TITULOS } from '../../datos/club';

// Dos cintas cruzadas (como las banderolas de la tribuna) con los años de los
// títulos nacionales (incluido 1934, el del tetracampeonato). Se mueven con el scroll usando CSS Scroll-Driven
// Animations (animation-timeline: view()), sin JavaScript. Si el navegador no
// las soporta, se deslizan solas en bucle (ver .cinta-* en globals.css).

function Fila({ invertida = false }: { invertida?: boolean }) {
  const items = [...TITULOS_NACIONALES, ...TITULOS_NACIONALES];
  return (
    <div className={`cinta-pista flex w-max items-center gap-6 py-3 ${invertida ? 'cinta-der' : 'cinta-izq'}`}>
      {items.map((anio, i) => (
        <span key={i} className="flex items-center gap-6 whitespace-nowrap">
          <span className="font-display text-3xl font-extrabold uppercase tracking-wide md:text-5xl">
            {anio}
          </span>
          <span aria-hidden className="text-xl opacity-60 md:text-2xl">★</span>
        </span>
      ))}
    </div>
  );
}

export default function CintaTitulos() {
  return (
    <section
      aria-label={`Los ${TOTAL_TITULOS} títulos nacionales: ${TITULOS_NACIONALES.join(', ')}`}
      className="cinta-escena relative isolate -my-px overflow-hidden bg-night py-16 md:py-24"
    >
      <div aria-hidden className="relative">
        <div className="-rotate-3 scale-105 border-y-2 border-night-ink/20 bg-accent-n text-night-deep shadow-[0_20px_50px_-20px_rgba(var(--glow),0.6)]">
          <Fila />
        </div>
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 rotate-2 scale-105 border-y-2 border-sec-n/30 bg-night-deep/95 text-night-ink [-webkit-text-stroke:0]">
          <Fila invertida />
        </div>
      </div>
    </section>
  );
}
