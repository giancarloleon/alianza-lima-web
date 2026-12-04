'use client';

import type { ComponentType } from 'react';
import type { MuralBarrio } from '../../datos/barrio';
import type { PropsMural } from './kit';
import { Nene10, PoetaDeLaZurda, PrimeroBuenosAmigos } from './Idolos';
import { AlegriaYSentimiento, CulturaPopular, LaFeDeUnPueblo, SenorDeLosMilagros } from './Fe';
import { SalidaBombo, SalidaCaldera, SalidaHinchada, UnSoloCorazon } from './Tribuna';

// Murales redibujados en SVG (id → componente).
export const DIBUJOS: Record<string, ComponentType<PropsMural>> = {
  'primero-buenos-amigos': PrimeroBuenosAmigos,
  'poeta-de-la-zurda': PoetaDeLaZurda,
  'nene-10': Nene10,
  'senor-de-los-milagros': SenorDeLosMilagros,
  'la-fe-de-un-pueblo': LaFeDeUnPueblo,
  'cultura-popular': CulturaPopular,
  'alegria-y-sentimiento-popular': AlegriaYSentimiento,
  'salida-la-caldera': SalidaCaldera,
  'salida-la-hinchada': SalidaHinchada,
  'salida-el-bombo': SalidaBombo,
  'un-solo-corazon': UnSoloCorazon,
};

export const esDibujo = (id: string) => id in DIBUJOS;

/** Muestra un mural dibujado. */
export function VistaMural({
  mural,
  animar = false,
  ajuste = 'cubrir',
  className = '',
  style,
  moverse,
}: {
  mural: MuralBarrio;
  animar?: boolean;
  ajuste?: 'cubrir' | 'contener';
  className?: string;
  style?: React.CSSProperties;
  moverse?: boolean;
}) {
  const Dibujo = DIBUJOS[mural.id];
  return (
    <div className={`absolute inset-0 ${className}`} style={style}>
      <Dibujo animar={animar} ajuste={ajuste} moverse={moverse} />
    </div>
  );
}
