import type { Metadata } from 'next';
import HomenajeFokker from './HomenajeFokker';

export const metadata: Metadata = {
  title: "Homenaje a los Potrillos '87",
  description:
    'En memoria del plantel de Alianza Lima que perdió la vida en la tragedia del Fokker, el 8 de diciembre de 1987.',
};

export default function PaginaFokker() {
  return <HomenajeFokker />;
}
