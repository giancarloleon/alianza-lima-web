'use client';

import { motion, useReducedMotion } from 'framer-motion';

// Texto que entra letra por letra (desenfoque + subida), como un marcador
// de estadio que se enciende. Los lectores de pantalla leen el texto completo.

export default function TextoCinetico({
  texto,
  retraso = 0,
  className = '',
}: {
  texto: string;
  retraso?: number;
  className?: string;
}) {
  const reducir = useReducedMotion();

  if (reducir) return <span className={className}>{texto}</span>;

  return (
    <span className={`inline-block ${className}`} aria-label={texto} role="text">
      {texto.split(' ').map((palabra, iPalabra, palabras) => {
        const previo = palabras.slice(0, iPalabra).join(' ').length;
        return (
          <span key={iPalabra} aria-hidden className="inline-block whitespace-nowrap">
            {palabra.split('').map((letra, iLetra) => (
              <motion.span
                key={iLetra}
                className="inline-block"
                initial={{ opacity: 0, y: '0.6em', filter: 'blur(10px)', rotateX: -80 }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)', rotateX: 0 }}
                transition={{
                  duration: 0.6,
                  delay: retraso + (previo + iLetra) * 0.035,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {letra}
              </motion.span>
            ))}
            {iPalabra < palabras.length - 1 && <span>&nbsp;</span>}
          </span>
        );
      })}
    </span>
  );
}
