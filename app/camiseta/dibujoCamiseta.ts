// Dibujo en <canvas> de la espalda de la camiseta con nombre y número.
// Si existe /camisetas/espalda-<modelo>.webp (foto real con fondo transparente,
// 960x1130) se usa tal cual; si no, la espalda se dibuja de forma procedural.
// Con foto real, el nombre y el parche se acomodan para no tapar a los
// patrocinadores (arriba hasta y≈300, abajo desde y≈1000 en el lienzo).

export type Modelo = 'principal' | 'alterna' | 'tercera';

export const MODELOS: { id: Modelo; nombre: string; detalle: string; frente: string }[] = [
  { id: 'principal', nombre: 'Principal', detalle: 'Blanquiazul', frente: '/titular.webp' },
  { id: 'alterna', nombre: 'Alterna', detalle: 'Blanca y azul marino', frente: '/alterna.webp' },
  { id: 'tercera', nombre: 'Tercera', detalle: '125 años', frente: '/125.webp' },
];

export type Opciones = {
  modelo: Modelo;
  nombre: string;
  numero: string;
  parche125: boolean;
  fondo: 'estadio' | 'transparente';
  fuente: string; // familia CSS de la tipografía display
  telaReal?: HTMLImageElement | null;
};

export const ANCHO = 1080;
export const ALTO = 1350;

const MARINO = '#0B132B';
const DORADO = '#D4AF37';

/** Silueta de la espalda (coordenadas pensadas para 1080×1350). */
function silueta(): Path2D {
  const p = new Path2D();
  p.moveTo(420, 190); // cuello izq.
  p.quadraticCurveTo(540, 225, 660, 190); // cuello
  p.lineTo(800, 225); // hombro der.
  p.quadraticCurveTo(900, 270, 985, 440); // manga
  p.lineTo(880, 520);
  p.lineTo(815, 455); // axila der.
  p.quadraticCurveTo(805, 820, 830, 1220); // costado
  p.quadraticCurveTo(540, 1265, 250, 1220); // basta
  p.quadraticCurveTo(275, 820, 265, 455); // costado izq.
  p.lineTo(200, 520);
  p.lineTo(95, 440);
  p.quadraticCurveTo(180, 270, 280, 225);
  p.closePath();
  return p;
}

function tela(ctx: CanvasRenderingContext2D, o: Opciones) {
  if (o.telaReal) {
    ctx.drawImage(o.telaReal, 60, 150, 960, 1130);
    return;
  }
  if (o.modelo === 'principal') {
    // Franjas verticales blanquiazules
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, ANCHO, ALTO);
    ctx.fillStyle = MARINO;
    for (let x = 95 + 60; x < 1000; x += 120) ctx.fillRect(x, 0, 60, ALTO);
  } else if (o.modelo === 'alterna') {
    // Blanca con banda central azul marino de bordes en sierra
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, ANCHO, ALTO);
    ctx.fillStyle = MARINO;
    ctx.fillRect(420, 0, 240, ALTO);
    for (let y = 0; y < ALTO; y += 28) {
      ctx.beginPath();
      ctx.moveTo(420, y);
      ctx.lineTo(396, y + 14);
      ctx.lineTo(420, y + 28);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(660, y);
      ctx.lineTo(684, y + 14);
      ctx.lineTo(660, y + 28);
      ctx.fill();
    }
  } else {
    // Tercera: negra con líneas doradas finas
    ctx.fillStyle = '#0c0c10';
    ctx.fillRect(0, 0, ANCHO, ALTO);
    ctx.strokeStyle = 'rgba(212,175,55,0.14)';
    ctx.lineWidth = 2;
    for (let x = 100; x < 1000; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, ALTO);
      ctx.stroke();
    }
  }
}

function colores(m: Modelo) {
  if (m === 'tercera') return { relleno: DORADO, borde: '#000000' };
  return { relleno: '#ffffff', borde: MARINO };
}

/** Nombre en arco, letra por letra. */
function textoEnArco(
  ctx: CanvasRenderingContext2D,
  texto: string,
  cx: number,
  cy: number,
  radio: number,
  tamano: number,
  fuente: string,
  relleno: string,
  borde: string
) {
  ctx.font = `800 ${tamano}px ${fuente}`;
  const espaciado = tamano * 0.06;
  const anchos = [...texto].map((c) => ctx.measureText(c).width + espaciado);
  const total = anchos.reduce((a, b) => a + b, 0) - espaciado;
  let angulo = -total / 2 / radio;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  [...texto].forEach((c, i) => {
    const mitad = (anchos[i] - espaciado) / 2;
    angulo += mitad / radio;
    ctx.save();
    ctx.translate(cx + radio * Math.sin(angulo), cy - radio * Math.cos(angulo));
    ctx.rotate(angulo);
    ctx.lineJoin = 'round';
    ctx.lineWidth = tamano * 0.14;
    ctx.strokeStyle = borde;
    ctx.strokeText(c, 0, 0);
    ctx.fillStyle = relleno;
    ctx.fillText(c, 0, 0);
    ctx.restore();
    angulo += (mitad + espaciado) / radio;
  });
}

/** Puños, cuello y pliegues de la espalda dibujada (no se usan con foto real). */
function acabados(ctx: CanvasRenderingContext2D, o: Opciones) {
  // Puños y cuello
  ctx.strokeStyle = o.modelo === 'tercera' ? DORADO : MARINO;
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.moveTo(95, 440);
  ctx.lineTo(200, 520);
  ctx.moveTo(985, 440);
  ctx.lineTo(880, 520);
  ctx.stroke();
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(420, 190);
  ctx.quadraticCurveTo(540, 225, 660, 190);
  ctx.stroke();

  // Sombreado de tela (pliegues suaves)
  const pliegue = ctx.createLinearGradient(250, 0, 830, 0);
  pliegue.addColorStop(0, 'rgba(0,0,0,0.22)');
  pliegue.addColorStop(0.25, 'rgba(0,0,0,0)');
  pliegue.addColorStop(0.75, 'rgba(0,0,0,0)');
  pliegue.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = pliegue;
  ctx.fillRect(0, 0, ANCHO, ALTO);
}

export function dibujar(canvas: HTMLCanvasElement, o: Opciones) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = ANCHO;
  canvas.height = ALTO;
  ctx.clearRect(0, 0, ANCHO, ALTO);

  // --- Fondo ---
  if (o.fondo === 'estadio') {
    const g = ctx.createRadialGradient(540, 420, 80, 540, 600, 900);
    g.addColorStop(0, o.modelo === 'tercera' ? '#2a2414' : '#1c2f6b');
    g.addColorStop(1, '#050914');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, ANCHO, ALTO);
    // Reflectores
    ctx.globalCompositeOperation = 'lighter';
    [140, 940].forEach((x) => {
      const r = ctx.createRadialGradient(x, 0, 0, x, 0, 520);
      r.addColorStop(0, 'rgba(255,255,255,0.22)');
      r.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = r;
      ctx.fillRect(0, 0, ANCHO, ALTO);
    });
    ctx.globalCompositeOperation = 'source-over';
    // Marca de agua
    ctx.font = `800 210px ${o.fuente}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.fillText('ALIANZA', 540, 1330);
  }

  // --- Camiseta ---
  const real = !!o.telaReal;
  if (real) {
    // Foto real: su propia forma, con sombra; sin silueta, ribetes ni pliegues dibujados
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 60;
    ctx.shadowOffsetY = 30;
    ctx.drawImage(o.telaReal!, 60, 150, 960, 1130);
    ctx.restore();
    ctx.save();
  } else {
    const forma = silueta();
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 60;
    ctx.shadowOffsetY = 30;
    ctx.fillStyle = '#000';
    ctx.fill(forma);
    ctx.restore();

    ctx.save();
    ctx.clip(forma);
    tela(ctx, o);
    acabados(ctx, o);
  }

  const c = colores(o.modelo);

  // --- Nombre ---
  const nombre = o.nombre.trim().toUpperCase() || 'TU NOMBRE';
  const tamNombre = nombre.length > 9 ? 78 : 92;
  textoEnArco(ctx, nombre, 540, real ? 1765 : 1720, 1340, tamNombre, o.fuente, c.relleno, c.borde);

  // --- Número ---
  const numero = o.numero || '10';
  ctx.font = `800 400px ${o.fuente}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 34;
  ctx.strokeStyle = c.borde;
  ctx.strokeText(numero, 540, 850);
  if (o.modelo !== 'tercera') {
    ctx.lineWidth = 12;
    ctx.strokeStyle = DORADO;
    ctx.strokeText(numero, 540, 850);
  }
  ctx.fillStyle = c.relleno;
  ctx.fillText(numero, 540, 850);

  // --- Parche 125 años ---
  if (o.parche125) {
    ctx.save();
    ctx.translate(540, real ? 935 : 1080);
    ctx.fillStyle = '#0c0c10';
    ctx.strokeStyle = DORADO;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-70, -55);
    ctx.lineTo(70, -55);
    ctx.lineTo(70, 20);
    ctx.quadraticCurveTo(0, 75, -70, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = DORADO;
    ctx.textAlign = 'center';
    ctx.font = `800 64px ${o.fuente}`;
    ctx.fillText('125', 0, 10);
    ctx.font = `700 20px ${o.fuente}`;
    ctx.fillText('AÑOS', 0, 36);
    ctx.restore();
  }
  ctx.restore();

  // --- Pie ---
  if (o.fondo === 'estadio') {
    ctx.textAlign = 'center';
    ctx.font = `700 34px ${o.fuente}`;
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText('ARRIBA ALIANZA · 1901 – 2026', 540, 1300);
  }
}
