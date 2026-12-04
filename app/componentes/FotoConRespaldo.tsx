'use client';

import { useState } from 'react';
import Image from 'next/image';

// Foto local con respaldo: si el archivo aún no existe (las imágenes las
// agrega el equipo), muestra las iniciales en tipografía display.

export function iniciales(nombre: string) {
  return nombre
    .replace(/[«»"]/g, '')
    .split(/\s+/)
    .filter((p) => p.length > 2 && p[0] === p[0].toUpperCase())
    .slice(0, 2)
    .map((p) => p[0])
    .join('');
}

export default function FotoConRespaldo({
  src,
  alt,
  nombre,
  sizes,
  className = 'object-cover',
  respaldoClase = 'bg-night text-accent-n/40',
}: {
  src: string;
  alt: string;
  nombre: string;
  sizes: string;
  className?: string;
  respaldoClase?: string;
}) {
  const [fallo, setFallo] = useState(false);

  if (fallo) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`absolute inset-0 grid place-items-center font-display text-7xl font-extrabold ${respaldoClase}`}
      >
        {iniciales(nombre)}
      </div>
    );
  }

  return <Image src={src} alt={alt} fill sizes={sizes} className={className} onError={() => setFallo(true)} />;
}
