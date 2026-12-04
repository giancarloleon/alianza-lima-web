'use client';

import { useSyncExternalStore } from 'react';

// true en pantallas sin cursor (celulares/tablets): ahí no hay "pasar el mouse".
const consulta = '(hover: none)';
function suscribir(aviso: () => void) {
  const mq = window.matchMedia(consulta);
  mq.addEventListener('change', aviso);
  return () => mq.removeEventListener('change', aviso);
}
export function useTactil() {
  return useSyncExternalStore(
    suscribir,
    () => window.matchMedia(consulta).matches,
    () => false
  );
}
