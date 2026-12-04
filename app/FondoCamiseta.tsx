'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useTheme } from './context/ThemeContext';

// Fondo del Hero que imita la tela de cada camiseta.
// Se coloca como primer hijo de la <section> del Hero (que es `relative`).

const ZIG = 14; // ancho de los dientes del zigzag (px)

function DientesZigzag({ lado }: { lado: 'izq' | 'der' }) {
  // Triángulos azul marino que sobresalen del borde de la banda.
  const puntos = lado === 'izq' ? `${ZIG},0 0,10 ${ZIG},20` : `0,0 ${ZIG},10 0,20`;
  const id = `zig-${lado}`;
  return (
    <svg
      width={ZIG}
      height="100%"
      className={`absolute top-0 h-full ${lado === 'izq' ? 'right-full' : 'left-full'}`}
    >
      <defs>
        <pattern id={id} width={ZIG} height="20" patternUnits="userSpaceOnUse">
          <polygon points={puntos} className="fill-night" />
        </pattern>
      </defs>
      <rect width={ZIG} height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/* PRINCIPAL: franjas verticales blanquiazules */
function FondoPrincipal() {
  return (
    <>
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, #ffffff 0%, #ffffff 15%, #0B132B 15%, #0B132B 30%)',
        }}
      />
      {/* Sombra en los bordes de cada franja: efecto de tela */}
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(0,0,0,0.10) 0%, transparent 2%, transparent 13%, rgba(0,0,0,0.10) 15%, transparent 17%, transparent 28%, rgba(0,0,0,0.10) 30%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 55% at 72% 35%, rgba(94,133,255,0.22), transparent 70%)',
        }}
      />
    </>
  );
}

/* ALTERNA: base blanca, banda azul marino central con dientes de sierra */
function FondoAlterna() {
  const triangulosIzquierda = {
    width: '14px',
    backgroundImage:
      'repeating-conic-gradient(from 243deg at 105% 50%, #0a1428 0deg 54deg, transparent 54deg 360deg)',
    backgroundSize: '15px 16px',
  };

  const triangulosDerecha = {
    width: '14px',
    backgroundImage:
      'repeating-conic-gradient(from 63deg at -5% 50%, #0a1428 0deg 54deg, transparent 54deg 360deg)',
    backgroundSize: '16px 16px',
  };



  return (
    <>
      {/* Fondo base blanco */}
      <div className="absolute inset-0 bg-white" />

      {/* Contenedor central de la franja */}
      <div className="absolute inset-y-0 left-[22%] right-[22%] lg:left-[32%] lg:right-[32%] flex items-stretch">
        
        {/* Triángulos sólidos izquierdos */}
        <div className="h-full shrink-0" style={triangulosIzquierda} />

        {/* Línea blanca delgada de separación */}
        <div className="h-full w-[3px] shrink-0 bg-white" />

        {/* Franja central azul marino */}
        <div className="relative h-full flex-1 bg-night">
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,255,255,0.06), transparent 40%, rgba(0,0,0,0.25))',
            }}
          />
        </div>

        {/* Línea blanca delgada de separación derecha */}
        <div className="h-full w-[3px] shrink-0 bg-white" />

        {/* Triángulos sólidos derechos */}
        <div className="h-full shrink-0" style={triangulosDerecha} />
      </div>
    </>
  );
}





/* TERCERA: negro con finas rayas horizontales doradas y "125" de marca de agua */
function FondoTercera() {
  return (
    <>
      <div className="absolute inset-0 bg-[#0C0C10]" />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(212,175,55,0.14) 0px, rgba(212,175,55,0.14) 1px, transparent 1px, transparent 14px)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(55% 60% at 75% 40%, rgba(224,185,63,0.22), transparent 70%)',
        }}
      />
      <span className="texto-contorno pointer-events-none absolute -right-6 top-24 hidden select-none font-display text-[22rem] font-extrabold leading-none [--contorno:rgba(212,175,55,0.2)] md:block">
        125
      </span>
    </>
  );
}

export default function FondoCamiseta() {
  const { theme } = useTheme();

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {/* Fundido suave al cambiar de camiseta */}
      <AnimatePresence initial={false}>
        <motion.div
          key={theme}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
        >
          {theme === 'light' && <FondoPrincipal />}
          {theme === 'dark' && <FondoAlterna />}
          {theme === 'third' && <FondoTercera />}
        </motion.div>
      </AnimatePresence>

      {/* Textura de tela y viñeta, comunes a las 3 camisetas */}
      <div className="textura-ruido absolute inset-0 opacity-[0.07] mix-blend-multiply" />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 85% at 50% 0%, transparent 55%, rgba(0,0,0,0.22))',
        }}
      />

      {/* Corte diagonal inferior hacia la siguiente sección */}
      <div
        className="absolute inset-x-0 bottom-0 h-12 bg-paper md:h-[72px]"
        style={{ clipPath: 'polygon(0 100%, 100% 0, 100% 100%)' }}
      />
    </div>
  );
}
