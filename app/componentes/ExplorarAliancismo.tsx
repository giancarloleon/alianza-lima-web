'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { FOKKER, ANIO_ACTUAL } from '../datos/club';
import { LEYENDAS } from '../datos/leyendas';

// Bloque final de la portada: puertas a las páginas internas.

const PUERTAS = [
  {
    href: '/murales',
    eyebrow: 'Experiencia 3D',
    titulo: 'Paseo por Matute',
    texto: 'Camina de noche por la calle de los murales hasta las luces del estadio.',
    icono: '3D',
    clase: 'from-[#060913] to-[#14286e]',
  },
  {
    href: '/leyendas',
    eyebrow: 'Galería',
    titulo: 'Las leyendas',
    texto: `${LEYENDAS.length} ídolos que vistieron la blanquiazul, de Manguera Villanueva a los bicampeones.`,
    icono: '★',
    clase: 'from-[#0B132B] to-[#1E3FCC]',
  },
  {
    href: '/camiseta',
    eyebrow: 'Interactivo',
    titulo: 'Tu camiseta',
    texto: 'Ponle tu nombre y tu número a la camiseta de tus amores y descárgala.',
    icono: '10',
    clase: 'from-[#1E3FCC] to-[#5E85FF]',
  },
  {
    href: '/fokker',
    eyebrow: 'En memoria',
    titulo: 'Los Potrillos del 87',
    texto: `Homenaje a quienes partieron el ${FOKKER.fecha}. A ${ANIO_ACTUAL - FOKKER.anio} años, siguen jugando.`,
    icono: '87',
    clase: 'from-[#050507] to-[#1a1a22]',
  },
];

export default function ExplorarAliancismo() {
  return (
    <section aria-labelledby="explorar-titulo" className="relative bg-night-deep px-6 py-24 text-night-ink md:py-32">
      <div className="mx-auto max-w-7xl">
        <p className="mb-3 text-center font-display text-sm font-semibold uppercase tracking-[0.35em] text-accent-n">
          Sigue explorando
        </p>
        <h2
          id="explorar-titulo"
          className="mb-14 text-center font-display text-5xl font-extrabold uppercase leading-none md:text-7xl"
        >
          Vive el aliancismo
        </h2>

        <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {PUERTAS.map((p, i) => (
            <motion.li
              key={p.href}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
            >
              <Link
                href={p.href}
                className={`borde-luminoso group relative flex h-full min-h-[320px] flex-col justify-end overflow-hidden rounded-3xl border border-night-line bg-gradient-to-br p-8 text-white ${p.clase}`}
              >
                <span
                  aria-hidden
                  className="absolute -right-4 -top-6 font-display text-[11rem] font-extrabold leading-none text-white/10 transition-transform duration-700 group-hover:-translate-y-2 group-hover:scale-110"
                >
                  {p.icono}
                </span>
                <span className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-white/70">{p.eyebrow}</span>
                <span className="font-display text-4xl font-extrabold uppercase leading-none">{p.titulo}</span>
                <span className="mt-3 text-sm leading-relaxed text-white/80">{p.texto}</span>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold">
                  Entrar
                  <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1.5">→</span>
                </span>
              </Link>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
