'use client';

import { motion, type Variants } from 'framer-motion';

// Título que se revela palabra por palabra deslizando desde una "máscara"
// (cada palabra vive en un contenedor con overflow oculto).

type Parte = { texto: string; acento?: boolean };

type Props = {
  partes: Parte[];
  className?: string;
  acentoClassName?: string;
};

const contenedor: Variants = {
  oculto: {},
  visible: { transition: { staggerChildren: 0.09 } },
};

const palabra: Variants = {
  oculto: { y: '115%' },
  visible: { y: '0%', transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] } },
};

export default function RevelarTitulo({
  partes,
  className = '',
  acentoClassName = 'text-accent-p',
}: Props) {
  return (
    <motion.h2
      initial="oculto"
      whileInView="visible"
      viewport={{ once: true, margin: '-80px' }}
      variants={contenedor}
      className={className}
    >
      {partes.flatMap((parte, i) =>
        parte.texto.split(' ').map((p, j) => (
          <span
            key={`${i}-${j}`}
            className="mr-[0.25em] -mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom last:mr-0"
          >
            <motion.span
              variants={palabra}
              className={`inline-block ${parte.acento ? acentoClassName : ''}`}
            >
              {p}
            </motion.span>
          </span>
        ))
      )}
    </motion.h2>
  );
}
