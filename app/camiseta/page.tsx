import type { Metadata } from 'next';
import ArmaTuCamiseta from './ArmaTuCamiseta';

export const metadata: Metadata = {
  title: 'Arma tu camiseta',
  description: 'Ponle tu nombre y tu número a la camiseta de Alianza Lima y descárgala.',
};

export default function PaginaCamiseta() {
  return <ArmaTuCamiseta />;
}
