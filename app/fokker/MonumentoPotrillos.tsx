/*
  Monumento a los Potrillos (referencia: public/ideas/2.png), dibujado en SVG:
  base y marco de mosaico, relieve dorado del plantel, balón y dos copas.
  Se dibuja en vez de usar la foto para no depender de una imagen con derechos
  de terceros y para mantener el tono sobrio de la página.
*/

const ORO_OSCURO = '#6b4f17';

/* ---------- Mosaico (venecitas grises irregulares) ---------- */
function azar(semilla: number) {
  let s = semilla;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}
const TESELAS = (() => {
  const a = azar(5);
  const tonos = ['#8d939a', '#a7adb3', '#bfc4c9', '#777d84', '#cfd3d7', '#9aa0a6'];
  const out: { d: string; f: string }[] = [];
  for (let fila = 0; fila < 3; fila++) {
    for (let col = 0; col < 4; col++) {
      const x = col * 11 + (fila % 2) * 5;
      const y = fila * 10;
      const j = () => (a() - 0.5) * 2.4;
      out.push({
        d: `M${x + j()},${y + j()} L${x + 10 + j()},${y + j()} L${x + 10 + j()},${y + 9 + j()} L${x + j()},${y + 9 + j()} Z`,
        f: tonos[Math.floor(a() * tonos.length)],
      });
    }
  }
  return out;
})();

/* ---------- Figuras del relieve ---------- */
function Halo({ x, y }: { x: number; y: number }) {
  // Los arcos acanalados detrás de cada cabeza
  return (
    <g fill="none" stroke={ORO_OSCURO} strokeOpacity="0.55" strokeWidth="0.8">
      <path d={`M${x - 15},${y + 4} A15 15 0 0 1 ${x + 15},${y + 4}`} />
      <path d={`M${x - 12},${y + 4} A12 12 0 0 1 ${x + 12},${y + 4}`} />
    </g>
  );
}

function DePie({ x, pieY = 356 }: { x: number; pieY?: number }) {
  const cab = pieY - 134;
  return (
    <g>
      <Halo x={x} y={cab - 2} />
      <circle cx={x} cy={cab} r="10" />
      <path
        d={`M${x - 4},${cab + 9} h8 l2,5 c8,1 12,4 13,10 l2,28 c0,3 -5,4 -6,1 l-3,-22 l-1,26 h-24 l-1,-26 l-3,22 c-1,3 -6,2 -6,-1 l2,-28 c1,-6 5,-9 13,-10 Z`}
      />
      <path d={`M${x - 13},${cab + 62} h26 l1,16 h-28 Z`} />
      <path d={`M${x - 12},${cab + 78} h10 l-1,48 h4 v8 h-14 l1,-8 Z`} />
      <path d={`M${x + 2},${cab + 78} h10 l1,48 v8 h-14 v-8 h4 Z`} />
    </g>
  );
}

function Agachado({ x, pieY = 364 }: { x: number; pieY?: number }) {
  const cab = pieY - 88;
  return (
    <g>
      <Halo x={x} y={cab - 2} />
      <circle cx={x} cy={cab} r="9.5" />
      <path
        d={`M${x - 4},${cab + 9} h8 l2,4 c8,1 11,4 12,10 l1,22 h-38 l1,-22 c1,-6 4,-9 12,-10 Z`}
      />
      {/* muslos flexionados y rodillas */}
      <path d={`M${x - 19},${cab + 45} h38 l6,14 c1,4 -2,6 -6,6 h-9 l-4,-8 h-6 l-4,8 h-9 c-4,0 -7,-2 -6,-6 Z`} />
      <path d={`M${x - 18},${cab + 65} h10 l1,18 h-12 Z`} />
      <path d={`M${x + 8},${cab + 65} h10 l1,18 h-12 Z`} />
    </g>
  );
}

function Copa({ x, base }: { x: number; base: number }) {
  return (
    <g fill="url(#mp-oro)" stroke={ORO_OSCURO} strokeWidth="1">
      <rect x={x - 20} y={base - 12} width="40" height="12" fill="#1f1f22" stroke="none" />
      <path d={`M${x - 12},${base - 12} h24 l-4,-10 h-16 Z`} />
      <path d={`M${x - 3},${base - 22} h6 l2,-22 h-10 Z`} />
      <path d={`M${x - 20},${base - 92} h40 c0,26 -8,40 -20,46 c-12,-6 -20,-20 -20,-46 Z`} />
      <path
        d={`M${x - 20},${base - 84} c-12,0 -14,18 -2,22 M${x + 20},${base - 84} c12,0 14,18 2,22`}
        fill="none"
        strokeWidth="3"
        stroke="url(#mp-oro)"
      />
      <ellipse cx={x} cy={base - 92} rx="20" ry="4" />
    </g>
  );
}

export default function MonumentoPotrillos({ className = '' }: { className?: string }) {
  const dePie = [168, 212, 256, 300, 344, 388, 432];
  const agachados = [190, 234, 278, 322, 366, 410];

  return (
    <svg
      viewBox="0 0 640 560"
      className={className}
      role="img"
      aria-label="Monumento a los Potrillos: relieve dorado del plantel sobre una base de mosaico, coronado por un balón y dos copas"
    >
      <defs>
        <linearGradient id="mp-oro" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f7e6a6" />
          <stop offset="0.45" stopColor="#d4ae56" />
          <stop offset="1" stopColor="#8c6a22" />
        </linearGradient>
        <linearGradient id="mp-panel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c99f45" />
          <stop offset="1" stopColor="#9f7a2c" />
        </linearGradient>
        <radialGradient id="mp-balon" cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#fff1bf" />
          <stop offset="0.45" stopColor="#d8b25a" />
          <stop offset="1" stopColor="#6f5118" />
        </radialGradient>
        <pattern id="mp-mosaico" width="44" height="30" patternUnits="userSpaceOnUse">
          <rect width="44" height="30" fill="#5d636a" />
          {TESELAS.map((t, i) => (
            <path key={i} d={t.d} fill={t.f} />
          ))}
        </pattern>
        <filter id="mp-relieve" x="-5%" y="-5%" width="110%" height="110%">
          <feDropShadow dx="1.6" dy="2.2" stdDeviation="1.2" floodColor="#3d2b08" floodOpacity="0.85" />
        </filter>
        <filter id="mp-sombra">
          <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#000" floodOpacity="0.6" />
        </filter>
      </defs>

      <g filter="url(#mp-sombra)">
        {/* Base */}
        <rect x="60" y="404" width="520" height="150" fill="url(#mp-mosaico)" />
        <rect x="48" y="394" width="544" height="16" fill="url(#mp-mosaico)" />
        <rect x="48" y="394" width="544" height="16" fill="#fff" opacity="0.12" />

        {/* Placa */}
        <rect x="250" y="426" width="140" height="100" rx="2" fill="#0d0d0f" stroke="#3a3a3e" />
        <circle cx="268" cy="442" r="7" fill="none" stroke="#bdbdbd" strokeOpacity="0.6" />
        <circle cx="372" cy="442" r="7" fill="none" stroke="#bdbdbd" strokeOpacity="0.6" />
        <rect x="282" y="438" width="76" height="3" fill="#bdbdbd" opacity="0.6" />
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i} fill="#9d9d9d" opacity="0.45">
            <rect x="262" y={456 + i * 8} width="52" height="2" />
            <rect x="326" y={456 + i * 8} width="52" height="2" />
          </g>
        ))}

        {/* Cuerpo con el relieve */}
        <rect x="78" y="176" width="484" height="220" fill="url(#mp-mosaico)" />
        <rect x="66" y="164" width="508" height="16" fill="url(#mp-mosaico)" />
        <rect x="66" y="164" width="508" height="16" fill="#fff" opacity="0.15" />

        {/* Panel dorado */}
        <rect x="104" y="194" width="432" height="184" fill="url(#mp-panel)" stroke={ORO_OSCURO} strokeWidth="3" />
        <rect x="112" y="202" width="416" height="168" fill="none" stroke="#f3dc95" strokeOpacity="0.45" />

        {/* Cartela en relieve */}
        <rect x="122" y="214" width="26" height="40" rx="3" fill="url(#mp-oro)" stroke={ORO_OSCURO} filter="url(#mp-relieve)" />

        {/* Plantel */}
        <g fill="url(#mp-oro)" stroke={ORO_OSCURO} strokeWidth="0.8" filter="url(#mp-relieve)">
          {dePie.map((x) => (
            <DePie key={x} x={x} />
          ))}
          {agachados.map((x) => (
            <Agachado key={x} x={x} />
          ))}
        </g>

        {/* Bandera en asta */}
        <g filter="url(#mp-relieve)">
          <rect x="470" y="214" width="3" height="146" fill="url(#mp-oro)" />
          <rect x="473" y="216" width="48" height="32" fill="url(#mp-oro)" stroke={ORO_OSCURO} strokeWidth="0.8" />
          <rect x="489" y="216" width="16" height="32" fill="#f3dc95" opacity="0.55" />
        </g>

        {/* Pedestal + balón */}
        <rect x="282" y="122" width="76" height="44" fill="#232327" />
        <rect x="276" y="116" width="88" height="10" fill="#2e2e33" />
        <circle cx="320" cy="66" r="56" fill="url(#mp-balon)" stroke={ORO_OSCURO} strokeWidth="1.5" />
        <g fill="none" stroke={ORO_OSCURO} strokeOpacity="0.75" strokeWidth="1.4">
          <path d="M320 40 l17 12 -6 20 h-22 l-6 -20 Z" />
          <path d="M320 40 V12 M337 52 l26 -8 M331 72 l14 22 M309 72 l-14 22 M303 52 l-26 -8" />
          <path d="M291 33 c-6 14 -8 26 -6 38 M349 33 c6 14 8 26 6 38 M300 108 c12 6 28 6 40 0" />
        </g>

        {/* Copas */}
        <Copa x={150} base={164} />
        <Copa x={490} base={164} />
      </g>
    </svg>
  );
}
