import type { Metadata } from 'next';
import GaleriaLeyendas from './GaleriaLeyendas';

export const metadata: Metadata = {
  title: 'Las leyendas',
  description:
    'Galería de los ídolos que vistieron la camiseta de Alianza Lima: del Rodillo Negro a los bicampeones de 2021 y 2022.',
};

export default function PaginaLeyendas() {
  return <GaleriaLeyendas />;
}
