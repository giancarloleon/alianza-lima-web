'use client';

import { useEffect, useState } from 'react';
import { FUNDACION } from '../../datos/club';

// Reloj vivo: cuánto tiempo lleva latiendo el club desde el 15/02/1901.
// Se calcula solo en el cliente (después de montar) para no romper la hidratación.

const NACIMIENTO = new Date(FUNDACION.anio, 1, 15, 0, 0, 0); // 15 de febrero (mes 1 = febrero)

function calcular(ahora: Date) {
  let anios = ahora.getFullYear() - NACIMIENTO.getFullYear();
  const aniversario = new Date(ahora.getFullYear(), 1, 15);
  if (ahora < aniversario) anios -= 1;
  const ultimo = new Date(NACIMIENTO.getFullYear() + anios, 1, 15);
  let resto = Math.floor((ahora.getTime() - ultimo.getTime()) / 1000);
  const dias = Math.floor(resto / 86400);
  resto -= dias * 86400;
  const horas = Math.floor(resto / 3600);
  resto -= horas * 3600;
  const minutos = Math.floor(resto / 60);
  const segundos = resto - minutos * 60;
  return { anios, dias, horas, minutos, segundos };
}

const dos = (n: number) => String(n).padStart(2, '0');

export default function RelojHistoria({ className = '' }: { className?: string }) {
  const [t, setT] = useState<ReturnType<typeof calcular> | null>(null);

  useEffect(() => {
    const tic = () => setT(calcular(new Date()));
    tic();
    const id = window.setInterval(tic, 1000);
    return () => window.clearInterval(id);
  }, []);

  const celdas = [
    { v: t ? String(t.anios) : '---', k: 'años' },
    { v: t ? String(t.dias) : '---', k: 'días' },
    { v: t ? dos(t.horas) : '--', k: 'h' },
    { v: t ? dos(t.minutos) : '--', k: 'min' },
    { v: t ? dos(t.segundos) : '--', k: 's' },
  ];

  return (
    <div className={className}>
      <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.22em] text-paper-muted">
        Latiendo desde el {FUNDACION.fecha}
      </p>
      {/* role="timer" sin aria-live: no se anuncia cada segundo */}
      <div role="timer" aria-label="Tiempo de vida del club" className="flex items-end gap-1.5 sm:gap-2">
        {celdas.map((c, i) => (
          <div key={c.k} className="flex items-end gap-1.5 sm:gap-2">
            <div className="flex flex-col items-center rounded-xl border border-paper-line bg-paper-card/80 px-2 py-1.5 sm:px-3">
              <span className="font-display text-2xl font-extrabold tabular-nums leading-none text-paper-ink sm:text-3xl">
                {c.v}
              </span>
              <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-paper-muted">
                {c.k}
              </span>
            </div>
            {i === 1 && <span aria-hidden className="pb-4 font-display text-xl text-accent-p">·</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
