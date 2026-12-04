'use client';

import Image from 'next/image';
import type { ComponentType } from 'react';
import type { MuralBarrio } from '../../datos/barrio';
import type { PropsMural } from './kit';
import { Nene10, PoetaDeLaZurda, PrimeroBuenosAmigos } from './Idolos';
import { AlegriaYSentimiento, CulturaPopular, LaFeDeUnPueblo, SenorDeLosMilagros } from './Fe';
import { SalidaBombo, SalidaCaldera, SalidaHinchada, UnSoloCorazon } from './Tribuna';

// Murales redibujados en SVG (id → componente). Los que no están aquí
// (las panorámicas de la calle) se muestran con su foto.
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

/** Muestra un mural: su dibujo animado o, si no tiene, su foto. */
export function VistaMural({
  mural,
  animar = false,
  ajuste = 'cubrir',
  sizes = '50vw',
  className = '',
  style,
  priority,
  liviano,
}: {
  mural: MuralBarrio;
  animar?: boolean;
  ajuste?: 'cubrir' | 'contener';
  sizes?: string;
  className?: string;
  style?: React.CSSProperties;
  priority?: boolean;
  liviano?: boolean;
}) {
  const Dibujo = DIBUJOS[mural.id];
  if (Dibujo) {
    return (
      <div className={`absolute inset-0 ${className}`} style={style}>
        <Dibujo animar={animar} ajuste={ajuste} liviano={liviano} />
      </div>
    );
  }
  return (
    <Image
      src={mural.imagen!}
      alt={`${mural.titulo}: ${mural.descripcion}`}
      fill
      sizes={sizes}
      priority={priority}
      className={`${ajuste === 'cubrir' ? 'object-cover' : 'object-contain'} ${className}`}
      style={style}
    />
  );
}
