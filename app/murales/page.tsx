import type { Metadata } from 'next';
import PaseoMatute from './PaseoMatute';

export const metadata: Metadata = {
  title: 'Paseo por Matute (3D)',
  description:
    'Camina de noche por la calle de los murales del barrio de Matute, en La Victoria, hasta el Estadio Alejandro Villanueva.',
};

export default function PaginaMurales() {
  return <PaseoMatute />;
}
