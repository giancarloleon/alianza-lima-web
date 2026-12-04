'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import Image from 'next/image';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useTheme, type Theme } from '../../context/ThemeContext';

// Camiseta del Hero con inclinación 3D:
// - Escritorio: sigue al mouse.
// - Móvil: sigue al giroscopio (DeviceOrientation). En iOS el permiso se pide
//   con un toque, porque Safari lo exige.
// Un brillo holográfico recorre la tela según el ángulo.

const IMAGENES: Record<Theme, { src: string; alt: string }> = {
  light: { src: '/camiseta-alianza-lima.png', alt: 'Camiseta principal blanquiazul de Alianza Lima' },
  dark: { src: '/alterna.png', alt: 'Camiseta alterna de Alianza Lima' },
  third: { src: '/retro.png', alt: 'Tercera camiseta de Alianza Lima, edición 125 años' },
};

type EventoOrientacionIOS = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

export default function CamisetaInteractiva() {
  const { theme } = useTheme();
  const reducir = useReducedMotion();
  const zona = useRef<HTMLDivElement>(null);
  const [pedirPermiso, setPedirPermiso] = useState(false);
  const [giroActivo, setGiroActivo] = useState(false);

  // -0.5 … 0.5 en cada eje
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotY = useSpring(useTransform(x, [-0.5, 0.5], [-18, 18]), { stiffness: 120, damping: 14 });
  const rotX = useSpring(useTransform(y, [-0.5, 0.5], [14, -14]), { stiffness: 120, damping: 14 });
  const brilloX = useTransform(x, [-0.5, 0.5], ['0%', '100%']);
  const brilloY = useTransform(y, [-0.5, 0.5], ['0%', '100%']);
  const brillo = useTransform(
    [brilloX, brilloY],
    ([bx, by]) =>
      `radial-gradient(circle at ${bx} ${by}, rgba(255,255,255,0.55), rgba(var(--glow),0.18) 30%, transparent 60%)`
  );
  const sombraX = useTransform(x, [-0.5, 0.5], [30, -30]);

  // Giroscopio
  useEffect(() => {
    if (reducir || typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) return;
    const esTactil = window.matchMedia('(pointer: coarse)').matches;
    if (!esTactil) return;

    const EventoDO = window.DeviceOrientationEvent as EventoOrientacionIOS;
    if (typeof EventoDO.requestPermission === 'function' && !giroActivo) {
      setPedirPermiso(true);
      return;
    }

    const alOrientar = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      // gamma: izquierda/derecha (-90..90) · beta: adelante/atrás (-180..180)
      x.set(Math.max(-0.5, Math.min(0.5, e.gamma / 50)));
      y.set(Math.max(-0.5, Math.min(0.5, (e.beta - 45) / 60)));
    };
    window.addEventListener('deviceorientation', alOrientar);
    return () => window.removeEventListener('deviceorientation', alOrientar);
  }, [reducir, giroActivo, x, y]);

  const activarGiro = async () => {
    const EventoDO = window.DeviceOrientationEvent as EventoOrientacionIOS;
    try {
      const r = await EventoDO.requestPermission?.();
      if (r === 'granted') setGiroActivo(true);
    } catch {
      /* el usuario lo negó */
    }
    setPedirPermiso(false);
  };

  const mover = (e: PointerEvent<HTMLDivElement>) => {
    if (reducir || e.pointerType !== 'mouse' || !zona.current) return;
    const r = zona.current.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width - 0.5);
    y.set((e.clientY - r.top) / r.height - 0.5);
  };
  const salir = () => {
    x.set(0);
    y.set(0);
  };

  const img = IMAGENES[theme];

  return (
    <div
      ref={zona}
      onPointerMove={mover}
      onPointerLeave={salir}
      className="relative flex w-full justify-center [perspective:1100px]"
    >
      <motion.div
        style={{ rotateX: rotX, rotateY: rotY, transformStyle: 'preserve-3d' }}
        className="relative aspect-square w-full max-w-[560px]"
      >
        {/* Sombra proyectada que se desplaza al revés de la inclinación */}
        <motion.div
          aria-hidden
          style={{ x: sombraX }}
          className="absolute bottom-[2%] left-1/2 h-8 w-2/3 -translate-x-1/2 rounded-[50%] bg-black/35 blur-2xl"
        />

        <AnimatePresence mode="popLayout">
          <motion.div
            key={theme}
            initial={{ opacity: 0, rotateY: -90, scale: 0.9 }}
            animate={{ opacity: 1, rotateY: 0, scale: 1 }}
            exit={{ opacity: 0, rotateY: 90, scale: 0.9 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
            style={{ transform: 'translateZ(40px)' }}
          >
            <Image
              src={img.src}
              alt={img.alt}
              fill
              sizes="(min-width: 1024px) 560px, 90vw"
              className="object-contain drop-shadow-2xl"
              priority
            />
            {/* Brillo holográfico recortado con la silueta de la camiseta */}
            {!reducir && (
              <motion.div
                aria-hidden
                className="pointer-events-none absolute inset-0 mix-blend-overlay"
                style={{
                  background: brillo,
                  WebkitMaskImage: `url(${img.src})`,
                  maskImage: `url(${img.src})`,
                  WebkitMaskSize: 'contain',
                  maskSize: 'contain',
                  WebkitMaskRepeat: 'no-repeat',
                  maskRepeat: 'no-repeat',
                  WebkitMaskPosition: 'center',
                  maskPosition: 'center',
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {pedirPermiso && (
        <button
          type="button"
          onClick={activarGiro}
          className="absolute bottom-0 left-1/2 z-20 -translate-x-1/2 rounded-full bg-black/60 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md"
        >
          📱 Inclina tu teléfono: activar movimiento
        </button>
      )}
    </div>
  );
}
