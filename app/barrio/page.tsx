import type { Metadata } from 'next';
import BarrioMatute from './BarrioMatute';
import { VARIABLES_FUENTES } from './fuentes';

export const metadata: Metadata = {
  title: 'El Barrio de Matute',
  description:
    'Galería de los murales de Matute, en La Victoria: raíces, ídolos, fe, tribuna y hermandad pintados en las paredes del barrio blanquiazul.',
};

export default function PaginaBarrio() {
  return (
    <div className={VARIABLES_FUENTES}>
      <BarrioMatute />
    </div>
  );
}
