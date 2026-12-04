'use client';

import { animate, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';

// Cuenta de `desde` a `hasta` cuando `activo` pasa a true.
// Con "reducir movimiento" activado en el sistema muestra el valor final.
export function useContador(desde: number, hasta: number, activo: boolean, duracion = 2.2) {
  const reducir = useReducedMotion();
  const [valor, setValor] = useState(desde);

  useEffect(() => {
    if (!activo) return;
    if (reducir) {
      setValor(hasta);
      return;
    }
    const controles = animate(desde, hasta, {
      duration: duracion,
      ease: 'easeOut',
      onUpdate: (v) => setValor(Math.round(v)),
    });
    return () => controles.stop();
  }, [activo, desde, hasta, duracion, reducir]);

  return valor;
}
