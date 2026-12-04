// Texturas procedurales (canvas → THREE.CanvasTexture), sin archivos externos.
import * as THREE from 'three';

function lienzo(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext('2d')! };
}

/** Generador pseudoaleatorio determinista (misma textura en cada visita). */
function azar(semilla: number) {
  let s = semilla;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function ruido(ctx: CanvasRenderingContext2D, w: number, h: number, intensidad: number, semilla: number) {
  const r = azar(semilla);
  const img = ctx.getImageData(0, 0, w, h);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * intensidad;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
}

function terminar(c: HTMLCanvasElement, repetirX = 1, repetirY = 1, color = true) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repetirX, repetirY);
  t.anisotropy = 8;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Muro de concreto pintado, con manchas de humedad. */
export function texturaMuro(repetir: number) {
  const { c, ctx } = lienzo(512, 512);
  ctx.fillStyle = '#8d8a84';
  ctx.fillRect(0, 0, 512, 512);
  const r = azar(7);
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = `rgba(${40 + r() * 30},${38 + r() * 25},${30 + r() * 20},${0.05 + r() * 0.08})`;
    ctx.beginPath();
    ctx.ellipse(r() * 512, r() * 512, 20 + r() * 90, 10 + r() * 60, r() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Chorreos de humedad desde arriba
  for (let i = 0; i < 18; i++) {
    const x = r() * 512;
    const g = ctx.createLinearGradient(0, 0, 0, 200 + r() * 200);
    g.addColorStop(0, 'rgba(30,28,24,0.22)');
    g.addColorStop(1, 'rgba(30,28,24,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 3 + r() * 10, 400);
  }
  ruido(ctx, 512, 512, 34, 11);
  return terminar(c, repetir, 1);
}

/** Asfalto con línea central amarilla discontinua (el canvas cubre 8 m de largo). */
export function texturaPista(repetir: number) {
  const { c, ctx } = lienzo(512, 1024);
  ctx.fillStyle = '#2a2b2e';
  ctx.fillRect(0, 0, 512, 1024);
  const r = azar(23);
  for (let i = 0; i < 3000; i++) {
    const v = 30 + r() * 40;
    ctx.fillStyle = `rgba(${v},${v},${v + 4},0.5)`;
    ctx.fillRect(r() * 512, r() * 1024, 2, 2);
  }
  // Parches de asfalto más nuevo
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = 'rgba(15,15,18,0.35)';
    ctx.fillRect(r() * 400, r() * 900, 60 + r() * 120, 40 + r() * 140);
  }
  ruido(ctx, 512, 1024, 26, 29);
  // Línea central (en x = 50% del ancho de la textura)
  ctx.fillStyle = '#d9b437';
  ctx.fillRect(250, 0, 12, 600);
  // Borde blanco junto a la vereda
  ctx.fillStyle = 'rgba(230,230,230,0.7)';
  ctx.fillRect(8, 0, 8, 1024);
  return terminar(c, 1, repetir);
}

/** Vereda de losetas. */
export function texturaVereda(repetir: number) {
  const { c, ctx } = lienzo(256, 256);
  ctx.fillStyle = '#8c8c88';
  ctx.fillRect(0, 0, 256, 256);
  ruido(ctx, 256, 256, 30, 41);
  ctx.strokeStyle = 'rgba(40,40,38,0.55)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 256; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  return terminar(c, 1, repetir);
}

/** Letrero del estadio. */
export function texturaLetrero(fuente: string) {
  const { c, ctx } = lienzo(2048, 256);
  // Franjas blanquiazules
  for (let x = 0; x < 2048; x += 128) {
    ctx.fillStyle = (x / 128) % 2 === 0 ? '#0B132B' : '#1E3FCC';
    ctx.fillRect(x, 0, 128, 256);
  }
  ctx.fillStyle = 'rgba(11,19,43,0.85)';
  ctx.fillRect(0, 40, 2048, 176);
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 120px ${fuente}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ESTADIO ALEJANDRO VILLANUEVA', 1024, 132);
  return terminar(c, 1, 1);
}
