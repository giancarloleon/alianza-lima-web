import { Anton, Permanent_Marker, Rye, Yellowtail } from 'next/font/google';
import type { FuenteSala } from '../datos/barrio';

// Tipografías sacadas de las propias paredes del barrio:
//  · fileteado  → Rye: letras de feria/fileteado («Cultura Popular», «Primero buenos amigos»)
//  · firma      → Yellowtail: brocha dorada en cursiva («La fe de un pueblo», «Un solo corazón»)
//  · brocha     → Permanent Marker: mayúsculas a mano alzada («Alegría y sentimiento popular»)
//  · plantilla  → Anton: rotulación de plantilla («Entre caballos y football», «SALIDA»)

export const rye = Rye({ weight: '400', subsets: ['latin'], variable: '--f-fileteado', display: 'swap' });
export const yellowtail = Yellowtail({ weight: '400', subsets: ['latin'], variable: '--f-firma', display: 'swap' });
export const marker = Permanent_Marker({ weight: '400', subsets: ['latin'], variable: '--f-brocha', display: 'swap' });
export const anton = Anton({ weight: '400', subsets: ['latin'], variable: '--f-plantilla', display: 'swap' });

export const VARIABLES_FUENTES = [rye.variable, yellowtail.variable, marker.variable, anton.variable].join(' ');

export const CLASE_FUENTE: Record<FuenteSala, string> = {
  fileteado: 'font-[family-name:var(--f-fileteado)]',
  firma: 'font-[family-name:var(--f-firma)]',
  brocha: 'font-[family-name:var(--f-brocha)]',
  plantilla: 'font-[family-name:var(--f-plantilla)] uppercase',
};
