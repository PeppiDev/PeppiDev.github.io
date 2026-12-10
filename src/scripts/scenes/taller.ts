// Interior del hangar (Sobre mí): sentado frente al escritorio del taller.
// El computador de terminal, el reloj de mesa, la lámpara y el plano del LZ 20
// se dibujan aquí; el texto de la pantalla es HTML puesto encima.

import { g } from '../dither';
import { FINENESS, profile } from '../zeppelin';
import { deskY, lamp, lampLight, lampRect, paper, room, shadow, view, windowPane, type Lamp, breach, brokenPane, rubble, cracks } from './desk';
import { rain } from './exterior';
import type { Env, Rect } from './types';

export function layout(W: number, H: number) {
  const v = view(W, H);
  const S = v.sh;
  // El computador manda: un terminal antiguo al centro-izquierda, con la pantalla grande
  // para que el texto se lea bien, y su teclado delante.
  const tcx = W * (v.port ? 0.5 : 0.36);
  const sw = W * (v.port ? 0.46 : 0.47); // ancho de la pantalla
  const bez = sw * 0.035; // marco del monitor
  const pitch = Math.min((W * (v.port ? 0.5 : 0.4)) / 14.5, S * 0.052); // paso de las teclas
  const kb = { y: S * 0.975 - pitch * 5.5, p: pitch };
  const top = S * (v.port ? 0.25 : 0.165); // bajo el botón de salida
  const caseBot = kb.y - S * 0.06;
  /** la pantalla (se llama sheet2 por la hoja que hubo antes) */
  const sheet2: Rect = { x: tcx - sw / 2, y: top, w: sw, h: caseBot - bez * 1.5 - top };
  // medidas heredadas: ancho del teclado y la altura donde aparece lo que uno dice
  const tw = pitch * 11.5;
  const platen = Math.round(kb.y);
  const lampL: Lamp = { bx: W * (v.port ? 0.88 : 0.9), by: S * 0.66, s: Math.min(S * 0.46, W * 0.36), dir: -1 };
  // lo que acompaña a la máquina, a su derecha: el plano contra el muro, los rollos, el reloj y el jarro
  const plan = v.port ? { x: W * 0.03, y: S * 0.2, w: W * 0.36 } : { x: W * 0.625, y: S * 0.17, w: W * 0.185 };
  const rolls = v.port ? { x: W * 0.05, len: W * 0.2 } : { x: W * 0.635, len: W * 0.13 };
  const clock = v.port ? { x: W * 0.765, y: deskY(v, 0.07), r: S * 0.06 } : { x: W * 0.715, y: deskY(v, 0.4), r: S * 0.088 };
  const mr = S * 0.034;
  const mug = { x: W * (v.port ? 0.86 : 0.87), y: S * (v.port ? 0.93 : 0.9), r: mr };
  const mugRect: Rect = { x: mug.x - mr * 1.4, y: mug.y - mr * 2.4, w: mr * 3.3, h: mr * 2.9 };
  return { v, tw, tcx, platen, sheet2, bez, kb, lamp: lampL, lampRect: lampRect(lampL), plan, rolls, clock, mug, mugRect };
}

export const horizon = (W: number, H: number) => view(W, H).sh * 0.34;
type Layout = ReturnType<typeof layout>;

// ── Teclado: cada tecla existe, se puede presionar y se hunde al escribir ──

const ROWS = ['1234567890-', 'QWERTYUIOP', 'ASDFGHJKLÑ,', 'ZXCVBNM.;:'];
const CHARS = ROWS.join('');
export const SPACE = CHARS.length;
/** Qué letra pone la tecla i (para reconocer lo que se escribe). */
export const charOf = (i: number) => (i === SPACE ? ' ' : (CHARS[i] ?? ''));

/** Estado vivo de la máquina: cuándo bajó cada tecla y dónde va el carro (-0.5..0.5). */
export const fx = { down: new Array<number>(SPACE + 1).fill(-9), carriage: 0, bones: -9, nuke: -999, hour: 0, sip: -9 };
/** Un sorbo: el jarro sube y vuelve a su lugar. */
export const sip = () => (fx.sip = performance.now() / 1000);
/** Fin del mundo: el destello y el hongo a lo lejos. */
export const nuke = () => (fx.nuke = performance.now() / 1000);
/** Remezón cuando llega la onda (en fracción del ancho). */
export function shake(t: number) {
  const k = t - fx.nuke - 1.3;
  if (k < 0 || k > 2.6) return 0;
  return Math.sin(k * 47) * Math.sin(k * 31 + 1) * 0.012 * (1 - k / 2.6);
}
/** Alguien pasa corriendo por fuera del ventanal. */
export const bones = () => (fx.bones = performance.now() / 1000);

/** Quedó de la máquina de escribir: el computador no tiene carro que se mueva. */
export const carriageDx = (_L: Layout) => 0;

export function keyboard(L: Layout) {
  const { tcx: cx, kb } = L;
  const p = kb.p;
  const keys: { x: number; y: number; r: number }[] = [];
  ROWS.forEach((row, i) => {
    const n = row.length;
    // cada fila va un poco corrida respecto de la de arriba, como en cualquier teclado
    for (let k = 0; k < n; k++) keys.push({ x: cx + (k - (n - 1) / 2) * p + (i - 1.5) * p * 0.24, y: kb.y + p * (0.62 + i), r: p * 0.4 });
  });
  const space: Rect = { x: cx - p * 3.3, y: kb.y + p * 4.32, w: p * 6.6, h: p * 0.66 };
  const rect: Rect = { x: cx - p * 6.5, y: kb.y, w: p * 13, h: p * 5.3 };
  return { keys, space, rect };
}

export function press(i: number) {
  if (i >= 0) fx.down[i] = performance.now() / 1000;
}

export function keyFor(ch: string) {
  if (ch === ' ') return SPACE;
  const up = ch.toUpperCase();
  const base = up === 'Ñ' ? up : up.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return CHARS.indexOf(base[0] ?? '?');
}

/** Tecla bajo un punto del lienzo (o -1). */
export function keyAt(W: number, H: number, x: number, y: number) {
  const K = keyboard(layout(W, H));
  let best = -1;
  let bd = Infinity;
  K.keys.forEach((k, i) => {
    const d = Math.hypot(k.x - x, (k.y - y) * 1.2);
    if (d < bd && d < k.r * 1.9) {
      bd = d;
      best = i;
    }
  });
  if (best < 0 && x >= K.space.x && x <= K.space.x + K.space.w && Math.abs(y - K.space.y - K.space.h / 2) < K.keys[0].r * 1.6) return SPACE;
  return best;
}

function blueprint(ctx: CanvasRenderingContext2D, x: number, y0: number, w: number, y1: number) {
  const inset = w * 0.035;
  const h = y1 - y0;
  const quad = (dx: number, dy: number) => {
    ctx.beginPath();
    ctx.moveTo(x + inset + dx, y0 + dy);
    ctx.lineTo(x + w - inset + dx, y0 + dy);
    ctx.lineTo(x + w + dx, y1 + dy);
    ctx.lineTo(x + dx, y1 + dy);
    ctx.closePath();
  };
  ctx.fillStyle = g(0);
  ctx.globalAlpha = 0.7;
  quad(4, 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = g(0.13, 0, 0.35);
  quad(0, 0);
  ctx.fill();
  ctx.strokeStyle = g(0.7);
  ctx.lineWidth = 1;
  ctx.stroke();

  // alzado lateral
  const L = w * 0.76;
  const R = L / FINENESS / 2;
  const zx = x + w * 0.12;
  const zy = y0 + h * 0.36;
  ctx.strokeStyle = g(1);
  ctx.beginPath();
  for (const sgn of [-1, 1])
    for (let i = 0; i <= 60; i++) {
      const u = Math.min(0.999, Math.max(0.001, i / 60));
      const px = zx + u * L;
      const py = zy + sgn * profile(u) * R;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
  // aletas, quilla y góndolas
  ctx.moveTo(zx + 0.77 * L, zy - profile(0.77) * R);
  ctx.lineTo(zx + 0.9 * L, zy - R * 1.1);
  ctx.lineTo(zx + 0.945 * L, zy - R * 1.1);
  ctx.lineTo(zx + 0.945 * L, zy + R * 1.1);
  ctx.lineTo(zx + 0.9 * L, zy + R * 1.1);
  ctx.lineTo(zx + 0.77 * L, zy + profile(0.77) * R);
  ctx.moveTo(zx + 0.2 * L, zy + R * 1.16);
  ctx.lineTo(zx + 0.7 * L, zy + R * 1.16);
  for (const u of [0.27, 0.6])
    ctx.rect(Math.round(zx + u * L) + 0.5, Math.round(zy + R * 1.45) + 0.5, Math.round(L * 0.074), Math.max(2, Math.round(R * 0.45)));
  ctx.stroke();
  ctx.strokeStyle = g(0.55);
  ctx.beginPath();
  for (let i = 2; i < 17; i++) {
    const u = i / 18;
    const px = Math.round(zx + u * L) + 0.5;
    ctx.moveTo(px, zy - profile(u) * R);
    ctx.lineTo(px, zy + profile(u) * R);
  }
  // cota de eslora
  const dy = Math.round(zy + R * 2.6) + 0.5;
  ctx.moveTo(zx, dy);
  ctx.lineTo(zx + L, dy);
  for (const px of [zx, zx + L]) {
    ctx.moveTo(Math.round(px) + 0.5, dy - 3);
    ctx.lineTo(Math.round(px) + 0.5, dy + 3);
  }
  // sección transversal: el prisma de 17 caras
  const sr = h * 0.15;
  const sx = x + w * 0.2;
  const sy = y1 - h * 0.24;
  for (let i = 0; i <= 17; i++) {
    const a = (i / 17) * Math.PI * 2;
    const px = sx + Math.sin(a) * sr;
    const py = sy - Math.cos(a) * sr;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.moveTo(sx - sr * 1.3, sy);
  ctx.lineTo(sx + sr * 1.3, sy);
  ctx.moveTo(sx, sy - sr * 1.3);
  ctx.lineTo(sx, sy + sr * 1.3);
  ctx.stroke();
  // cajetín
  const tx = Math.round(x + w * 0.6);
  const ty = Math.round(y1 - h * 0.32);
  const tW = Math.round(w * 0.33);
  const tH = Math.round(h * 0.24);
  ctx.strokeStyle = g(0.8);
  ctx.strokeRect(tx + 0.5, ty + 0.5, tW, tH);
  ctx.fillStyle = g(0.95);
  ctx.fillRect(tx + 4, ty + 4, Math.round(tW * 0.42), 2);
  ctx.fillStyle = g(0.6);
  for (let i = 1; i < 4; i++) ctx.fillRect(tx + 4, ty + 4 + Math.round((i * (tH - 8)) / 4), Math.round(tW * (0.75 - i * 0.12)), 1);
  // cinta
  ctx.fillStyle = g(0.9, 0.7);
  ctx.fillRect(Math.round(x + inset + 4), Math.round(y0 - 2), 7, 4);
  ctx.fillRect(Math.round(x + w - inset - 11), Math.round(y0 - 2), 7, 4);
}

// números de 3×5 puntos: lo justo para que una esfera se pueda leer después del tramado
const DIGITS: Record<string, string> = {
  '0': '111101101101111',
  '1': '010110010010111',
  '2': '111001111100111',
  '3': '111001111001111',
  '4': '101101111001001',
  '5': '111100111001111',
  '6': '111100111101111',
  '7': '111001010010010',
  '8': '111101111101111',
  '9': '111101111001111',
  '-': '000000111000000',
};
function digits(ctx: CanvasRenderingContext2D, text: string, cx: number, cy: number, u: number) {
  const w = text.length * 4 * u - u;
  let x = Math.round(cx - w / 2);
  const y = Math.round(cy - 2.5 * u);
  for (const ch of text) {
    const d = DIGITS[ch];
    if (d) for (let i = 0; i < 15; i++) if (d[i] === '1') ctx.fillRect(x + (i % 3) * u, y + Math.floor(i / 3) * u, u, u);
    x += 4 * u;
  }
}

function clock(ctx: CanvasRenderingContext2D, cx: number, by: number, r: number, hour: number, sec: number) {
  const cy = by - r * 1.15;
  shadow(ctx, cx + r * 0.25, by, r * 1.15, r * 0.2);
  ctx.lineCap = 'round';
  ctx.strokeStyle = g(0.6);
  ctx.lineWidth = Math.max(2, r * 0.14);
  ctx.beginPath();
  for (const s of [-1, 1]) {
    ctx.moveTo(cx + s * r * 0.55, cy + r * 0.75);
    ctx.lineTo(cx + s * r * 0.85, by);
  }
  ctx.stroke();
  ctx.lineCap = 'butt';
  // campanillas, martillo y asa
  for (const s of [-1, 1]) {
    ctx.fillStyle = g(s < 0 ? 0.9 : 0.5);
    ctx.beginPath();
    ctx.ellipse(cx + s * r * 0.62, cy - r * 0.9, r * 0.42, r * 0.3, s * 0.6, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = g(0.15);
    ctx.fillRect(Math.round(cx + s * r * 0.62) - 1, Math.round(cy - r * 0.92), 2, Math.round(r * 0.2));
  }
  ctx.fillStyle = g(0.7);
  ctx.fillRect(Math.round(cx) - 1, Math.round(cy - r * 1.3), 2, Math.round(r * 0.32));
  ctx.strokeStyle = g(0.75);
  ctx.lineWidth = Math.max(1, r * 0.08);
  ctx.beginPath();
  ctx.arc(cx, cy - r * 1.02, r * 0.42, Math.PI, 0);
  ctx.stroke();
  // caja con espesor, bisel y esfera
  ctx.fillStyle = g(0.12);
  ctx.beginPath();
  ctx.arc(cx + r * 0.1, cy + r * 0.04, r * 1.02, 0, 7);
  ctx.fill();
  const bz = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  bz.addColorStop(0, g(1));
  bz.addColorStop(0.5, g(0.5));
  bz.addColorStop(1, g(0.12));
  ctx.fillStyle = bz;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, 7);
  ctx.fill();
  ctx.fillStyle = g(0);
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.91, 0, 7);
  ctx.fill();
  ctx.fillStyle = g(1);
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.88, 0, 7);
  ctx.fill();
  // minutos en el borde, horas más largas y los doce números
  const big = r > 20;
  ctx.fillStyle = g(0);
  for (let i = 0; i < 60; i++) {
    const hourMark = i % 5 === 0;
    if (!hourMark && !big) continue;
    const a = (i / 60) * Math.PI * 2;
    const r0 = r * (hourMark ? 0.76 : 0.82);
    const n = Math.max(1, Math.round(r * 0.86 - r0));
    for (let k = 0; k <= n; k++) {
      const rr = r0 + k;
      ctx.fillRect(Math.round(cx + Math.sin(a) * rr - (hourMark && big ? 0.5 : 0)), Math.round(cy - Math.cos(a) * rr), hourMark && big ? 2 : 1, 1);
    }
  }
  if (big) {
    const u = Math.max(1, Math.round(r / 42));
    for (let h = 1; h <= 12; h++) {
      const a = (h / 12) * Math.PI * 2;
      digits(ctx, String(h), cx + Math.sin(a) * r * 0.6 + 0.5, cy - Math.cos(a) * r * 0.6 + 0.5, u);
    }
  }
  // horario corto y grueso, minutero largo: la hora se lee al minuto
  const ha = ((hour % 12) / 12) * Math.PI * 2;
  const ma = (hour % 1) * Math.PI * 2;
  ctx.strokeStyle = g(0);
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(2, r * 0.11);
  ctx.beginPath();
  ctx.moveTo(cx - Math.sin(ha) * r * 0.08, cy + Math.cos(ha) * r * 0.08);
  ctx.lineTo(cx + Math.sin(ha) * r * 0.4, cy - Math.cos(ha) * r * 0.4);
  ctx.stroke();
  ctx.lineWidth = Math.max(1.5, r * 0.06);
  ctx.beginPath();
  ctx.moveTo(cx - Math.sin(ma) * r * 0.1, cy + Math.cos(ma) * r * 0.1);
  ctx.lineTo(cx + Math.sin(ma) * r * 0.72, cy - Math.cos(ma) * r * 0.72);
  ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.lineWidth = 1;
  // segundero, a saltos
  const sa = (sec / 60) * Math.PI * 2;
  ctx.strokeStyle = g(0.75, 1);
  ctx.beginPath();
  ctx.moveTo(cx - Math.sin(sa) * r * 0.18, cy + Math.cos(sa) * r * 0.18);
  ctx.lineTo(cx + Math.sin(sa) * r * 0.78, cy - Math.cos(sa) * r * 0.78);
  ctx.stroke();
  ctx.fillStyle = g(0);
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(1.5, r * 0.07), 0, 7);
  ctx.fill();
  ctx.fillStyle = g(0.9, 1);
  ctx.fillRect(Math.round(cx), Math.round(cy), 1, 1);
}

/** El computador: monitor de tubo con su pie, y el teclado delante. El texto de la pantalla es HTML encima. */
function computer(ctx: CanvasRenderingContext2D, L: Layout, t: number, doom: boolean) {
  const { tcx: cx, sheet2: sc, bez: b, kb, v } = L;
  const p = kb.p;
  const K = keyboard(L);
  const isDown = (i: number) => t - fx.down[i] < 0.13;
  const cas: Rect = { x: sc.x - b * 1.3, y: sc.y - b * 1.2, w: sc.w + b * 2.6, h: sc.h + b * 3.1 };
  const cb = cas.y + cas.h; // base de la caja
  const rr = (r: Rect, rad: number) => {
    ctx.beginPath();
    ctx.roundRect(Math.round(r.x), Math.round(r.y), Math.round(r.w), Math.round(r.h), rad);
  };

  // ── pie del monitor ──
  const baseY = cb + (kb.y - cb) * 0.55;
  shadow(ctx, cx + sc.w * 0.03, baseY + b * 0.3, sc.w * 0.34, b * 0.7);
  ctx.fillStyle = g(0.22);
  ctx.fillRect(Math.round(cx - sc.w * 0.085), Math.round(cb) - 1, Math.round(sc.w * 0.17), Math.round(baseY - cb) + 1);
  ctx.fillStyle = g(0.6);
  ctx.fillRect(Math.round(cx - sc.w * 0.085), Math.round(cb) - 1, 2, Math.round(baseY - cb) + 1);
  const bg0 = ctx.createLinearGradient(0, baseY - b * 0.6, 0, baseY + b * 0.6);
  bg0.addColorStop(0, g(0.85));
  bg0.addColorStop(1, g(0.35));
  ctx.fillStyle = bg0;
  ctx.beginPath();
  ctx.ellipse(cx, baseY, sc.w * 0.25, b * 0.6, 0, 0, 7);
  ctx.fill();

  // ── caja del monitor: plástico claro, con el canto de arriba tomando luz ──
  ctx.fillStyle = g(0.1);
  rr({ x: cas.x + b * 0.35, y: cas.y + b * 0.3, w: cas.w, h: cas.h }, b * 0.9);
  ctx.fill();
  const cg = ctx.createLinearGradient(0, cas.y, 0, cb);
  cg.addColorStop(0, g(0.9));
  cg.addColorStop(0.08, g(0.72));
  cg.addColorStop(1, g(0.46));
  ctx.fillStyle = cg;
  rr(cas, b * 0.9);
  ctx.fill();
  // el hueco del tubo y el vidrio
  ctx.fillStyle = g(0.28);
  rr({ x: sc.x - b * 0.55, y: sc.y - b * 0.55, w: sc.w + b * 1.1, h: sc.h + b * 1.1 }, b * 0.9);
  ctx.fill();
  ctx.fillStyle = g(0.02);
  rr({ x: sc.x - b * 0.25, y: sc.y - b * 0.25, w: sc.w + b * 0.5, h: sc.h + b * 0.5 }, b * 0.7);
  ctx.fill();
  if (v.port && !doom) {
    // en vertical el texto va abajo: aquí la pantalla solo muestra sus renglones
    ctx.fillStyle = g(0.9, 1);
    const lh = Math.max(3, Math.round(sc.h / 11));
    for (let i = 0; i < 8; i++) {
      const wv = [0.42, 0.86, 0.8, 0.52, 0, 0.88, 0.74, 0.3][i];
      if (wv) ctx.fillRect(Math.round(sc.x + sc.w * 0.07), Math.round(sc.y + sc.h * 0.12 + i * lh), Math.round(sc.w * wv), Math.max(1, Math.round(lh * 0.3)));
    }
  }
  // mentón: rejilla, perillas y la luz de encendido
  const my = Math.round(sc.y + sc.h + b * 1.15);
  ctx.fillStyle = g(0.2);
  for (let i = 0; i < 7; i++) ctx.fillRect(Math.round(cas.x + b * 1.6 + i * Math.max(3, b * 0.45)), my - 1, 1, Math.max(3, Math.round(b * 0.6)));
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = g(0.25);
    ctx.beginPath();
    ctx.arc(cas.x + cas.w - b * (3.4 + i * 1.3), my + b * 0.2, Math.max(1.5, b * 0.32), 0, 7);
    ctx.fill();
  }
  ctx.fillStyle = doom ? g(0.2) : g(1, 1);
  ctx.fillRect(Math.round(cas.x + cas.w - b * 1.9), my, Math.max(2, Math.round(b * 0.4)), Math.max(2, Math.round(b * 0.3)));

  // ── teclado: caja baja, en cuña, con su cable ──
  const kt = kb.y - p * 0.1;
  const kbot = kb.y + p * 5.3;
  const hw0 = p * 6.55;
  const hw1 = p * 6.95;
  ctx.strokeStyle = g(0.12);
  ctx.lineWidth = Math.max(1.5, p * 0.09);
  ctx.beginPath();
  ctx.moveTo(cx + p * 4.5, kt);
  ctx.bezierCurveTo(cx + p * 5, kt - p * 1.1, cx + sc.w * 0.3, baseY + p * 0.9, cx + sc.w * 0.21, baseY);
  ctx.stroke();
  ctx.lineWidth = 1;
  shadow(ctx, cx + p * 0.4, kbot + p * 0.25, hw1 * 1.04, p * 0.5);
  const poly = (pts: [number, number][]) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
  };
  ctx.fillStyle = g(0.2);
  poly([[cx - hw1, kbot], [cx + hw1, kbot], [cx + hw1, kbot + p * 0.42], [cx - hw1, kbot + p * 0.42]]);
  ctx.fill();
  const kg = ctx.createLinearGradient(0, kt, 0, kbot);
  kg.addColorStop(0, g(0.86));
  kg.addColorStop(0.1, g(0.66));
  kg.addColorStop(1, g(0.5));
  ctx.fillStyle = kg;
  poly([[cx - hw0, kt], [cx + hw0, kt], [cx + hw1, kbot], [cx - hw1, kbot]]);
  ctx.fill();
  // el foso de las teclas
  ctx.fillStyle = g(0.05);
  poly([[cx - p * 6.1, kb.y + p * 0.12], [cx + p * 6.1, kb.y + p * 0.12], [cx + p * 6.3, kb.y + p * 5.1], [cx - p * 6.3, kb.y + p * 5.1]]);
  ctx.fill();
  const cap = (x: number, y: number, w: number, h: number, dn: boolean) => {
    const d = dn ? Math.max(1, Math.round(p * 0.1)) : 0;
    const X = Math.round(x);
    const Y = Math.round(y) + d;
    const Wd = Math.max(2, Math.round(w));
    const Hd = Math.max(2, Math.round(h));
    if (!dn) {
      // el faldón de la tecla, que desaparece cuando se hunde
      ctx.fillStyle = g(0.3);
      ctx.fillRect(X, Y + Hd, Wd, Math.max(1, Math.round(p * 0.12)));
    }
    ctx.fillStyle = dn ? g(0.6, 0.35) : g(0.95);
    ctx.fillRect(X, Y, Wd, Hd);
  };
  K.keys.forEach((k, i) => cap(k.x - k.r, k.y - k.r, k.r * 2, k.r * 1.8, isDown(i)));
  cap(K.space.x, K.space.y, K.space.w, K.space.h, isDown(SPACE));
}

function mug(ctx: CanvasRenderingContext2D, cx: number, by: number, r: number, lifted = false) {
  if (!lifted) shadow(ctx, cx + r * 0.3, by, r * 1.3, r * 0.3);
  ctx.strokeStyle = g(0.7);
  ctx.lineWidth = Math.max(2, r * 0.22);
  ctx.beginPath();
  ctx.arc(cx + r, by - r * 0.95, r * 0.5, -1.3, 1.3);
  ctx.stroke();
  ctx.lineWidth = 1;
  const bg = ctx.createLinearGradient(cx - r, 0, cx + r, 0);
  bg.addColorStop(0, g(0.95));
  bg.addColorStop(0.45, g(0.6));
  bg.addColorStop(1, g(0.15));
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.ellipse(cx, by, r, r * 0.3, 0, 0, Math.PI);
  ctx.lineTo(cx - r, by - r * 1.8);
  ctx.lineTo(cx + r, by - r * 1.8);
  ctx.fill();
  ctx.fillStyle = g(1);
  ctx.beginPath();
  ctx.ellipse(cx, by - r * 1.8, r, r * 0.3, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = g(0.03);
  ctx.beginPath();
  ctx.ellipse(cx, by - r * 1.76, r * 0.82, r * 0.22, 0, 0, 7);
  ctx.fill();
}

/** Esqueleto a toda carrera, de perfil: `h` de alto, pies en (x, y), `ph` la fase de la zancada. */
function skeleton(ctx: CanvasRenderingContext2D, x: number, y0: number, h: number, ph: number) {
  const y = y0 - Math.abs(Math.sin(ph)) * h * 0.05;
  const leg = h * 0.24;
  const arm = h * 0.17;
  const hip: [number, number] = [x, y - h * 0.46];
  const neck: [number, number] = [x + h * 0.13, y - h * 0.8];
  const head: [number, number] = [x + h * 0.2, y - h * 0.9];
  const seg = (p: [number, number], a: number, l: number): [number, number] => [p[0] + Math.sin(a) * l, p[1] + Math.cos(a) * l];
  const limbs: [number, number][][] = [];
  for (const side of [0, Math.PI]) {
    const a = Math.sin(ph + side) * 1.05;
    const knee = seg(hip, a, leg);
    const foot = seg(knee, a - 0.25 - 1.3 * Math.max(0, Math.cos(ph + side)), leg);
    limbs.push([hip, knee, foot, [foot[0] + h * 0.06, foot[1]]]);
    const b = -Math.sin(ph + side) * 1.2;
    const elbow = seg(neck, b, arm);
    limbs.push([neck, elbow, seg(elbow, b + 1.5, arm)]);
  }
  const r = h * 0.095;
  // dos pasadas: contorno oscuro y hueso claro encima
  for (const [tone, grow] of [[0, 2], [0.97, 0]] as const) {
    ctx.strokeStyle = ctx.fillStyle = g(tone);
    ctx.lineWidth = Math.max(1.5, h * 0.035) + grow;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (const l of limbs) l.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])));
    ctx.moveTo(hip[0], hip[1]);
    ctx.lineTo(neck[0], neck[1]);
    // costillas y pelvis
    for (let i = 1; i <= 3; i++) {
      const cx = neck[0] + (hip[0] - neck[0]) * i * 0.2;
      const cy = neck[1] + (hip[1] - neck[1]) * i * 0.2;
      ctx.moveTo(cx - h * 0.055, cy + h * 0.015);
      ctx.lineTo(cx + h * 0.085, cy - h * 0.01);
    }
    ctx.moveTo(hip[0] - h * 0.05, hip[1]);
    ctx.lineTo(hip[0] + h * 0.05, hip[1]);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(head[0], head[1], r + grow / 2, 0, 7);
    ctx.fill();
    ctx.fillRect(Math.round(head[0] - r * 0.1 - grow / 2), Math.round(head[1] + r * 0.5), Math.round(r * 0.95 + grow), Math.round(r * 0.75 + grow / 2));
  }
  ctx.lineWidth = 1;
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'miter';
  // cuenca, nariz y dientes
  ctx.fillStyle = g(0);
  const e = Math.max(2, Math.round(r * 0.5));
  ctx.fillRect(Math.round(head[0] + r * 0.15), Math.round(head[1] - r * 0.35), e, e);
  ctx.fillRect(Math.round(head[0] + r * 0.8), Math.round(head[1] + r * 0.2), 1, Math.max(1, Math.round(r * 0.3)));
  for (let i = 0; i < 3; i++) ctx.fillRect(Math.round(head[0] + r * 0.1 + i * 2), Math.round(head[1] + r * 0.85), 1, Math.max(1, Math.round(r * 0.35)));
}

export function draw(ctx: CanvasRenderingContext2D, W: number, H: number, t: number, env: Env) {
  const L = layout(W, H);
  const { v } = L;
  const S = v.sh;
  room(ctx, W, H, v, env);

  if (env.doom) {
    breach(ctx, W * (v.port ? 0.55 : 0.58), S * 0.15, W * (v.port ? 0.13 : 0.1), S * 0.13, 4.2);
    breach(ctx, W * 0.36, S * 0.03, W * 0.05, S * 0.05, 11.5);
  }
  lampLight(ctx, L.lamp, env.lamp, v);

  // Ventanal del hangar, recortado por el borde
  const win: Rect = { x: W * (v.port ? 0.74 : 0.8), y: -S * 0.04, w: W * 0.3, h: S * 0.28 };
  env.doom ? brokenPane(ctx, win, env.daylight) : windowPane(ctx, win, 2, 2, env.daylight);
  let bars = false;
  {
    // el esqueleto: cruza el ventanal de izquierda a derecha, por detrás de los palillos
    const k = (t - fx.bones) / 1.25;
    if (k > 0 && k < 1) {
      const wx = Math.round(win.x);
      const wy = Math.round(win.y);
      const wh = Math.round(win.h);
      const vis = Math.min(W, win.x + win.w) - win.x;
      const sh = win.h * 1.3; // tamaño natural: se ve de la cadera hacia arriba, el resto lo tapa el muro
      ctx.save();
      ctx.beginPath();
      ctx.rect(wx, wy, Math.round(win.w), wh);
      ctx.clip();
      skeleton(ctx, win.x - sh * 0.5 + (vis + sh) * k, win.y + win.h * 1.02 + sh * 0.46, sh, t * 21);
      ctx.restore();
      bars = true;
    }
  }
  const nk = t - fx.nuke;
  if (nk > 0 && nk < 30 && !env.doom) {
    // el hongo: bola de fuego que sube, tallo, anillo de condensación y el horizonte a contraluz
    bars = true;
    const vis = Math.min(W, win.x + win.w) - win.x;
    const cx = win.x + vis * 0.45;
    const gy = win.y + win.h * 0.9;
    const e = 1 - Math.exp(-nk / 1.1);
    const hot = Math.max(0.2, 1 - nk / 3.5);
    const rx = win.h * 0.3 * e;
    const top = gy - win.h * 0.62 * e;
    ctx.save();
    ctx.beginPath();
    ctx.rect(Math.round(win.x), Math.round(win.y), Math.round(win.w), Math.round(win.h));
    ctx.clip();
    ctx.fillStyle = g(0.3, hot * 0.6, 0.5);
    ctx.beginPath();
    ctx.ellipse(cx, gy, rx * 1.5, win.h * 0.07 * e, 0, 0, 7);
    ctx.fill();
    const stem = ctx.createLinearGradient(cx - rx * 0.3, 0, cx + rx * 0.3, 0);
    stem.addColorStop(0, g(0.8, hot));
    stem.addColorStop(1, g(0.15, hot * 0.5));
    ctx.fillStyle = stem;
    ctx.beginPath();
    ctx.moveTo(cx - rx * 0.42, gy);
    ctx.quadraticCurveTo(cx - rx * 0.12, (gy + top) / 2, cx - rx * 0.3, top);
    ctx.lineTo(cx + rx * 0.3, top);
    ctx.quadraticCurveTo(cx + rx * 0.12, (gy + top) / 2, cx + rx * 0.42, gy);
    ctx.fill();
    ctx.fillStyle = g(0.2, hot * 0.5);
    ctx.beginPath();
    ctx.ellipse(cx, top + rx * 0.16, rx * 0.9, rx * 0.4, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = g(0.9, hot);
    for (const [ox, oy, r] of [[0, -0.1, 1], [-0.55, 0.08, 0.6], [0.55, 0.06, 0.62], [-0.2, -0.38, 0.6], [0.28, -0.34, 0.55]]) {
      ctx.beginPath();
      ctx.ellipse(cx + ox * rx, top + oy * rx, r * rx * 0.75, r * rx * 0.5, 0, 0, 7);
      ctx.fill();
    }
    ctx.strokeStyle = g(0.95, 0, 0.4);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(cx, gy - win.h * 0.3 * e, rx * (0.6 + nk * 0.5), rx * 0.1, 0, 0, 7);
    ctx.stroke();
    ctx.fillStyle = g(0.03);
    ctx.beginPath();
    ctx.moveTo(win.x, win.y + win.h);
    for (let x = 0; x <= win.w; x += 2) ctx.lineTo(win.x + x, gy - Math.abs(Math.sin(x * 0.21) + Math.sin(x * 0.083)) * win.h * 0.02);
    ctx.lineTo(win.x + win.w, win.y + win.h);
    ctx.fill();
    // el destello
    const flash = Math.max(0, 1 - nk / 0.7);
    if (flash > 0) {
      ctx.globalAlpha = flash;
      ctx.fillStyle = g(1, 0.5);
      ctx.fillRect(win.x, win.y, win.w, win.h);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }
  if (bars && !env.doom) {
    ctx.fillStyle = g(0.1 + 0.3 * env.daylight);
    ctx.fillRect(Math.round(win.x + win.w / 2) - 1, Math.round(win.y), 2, Math.round(win.h));
    ctx.fillRect(Math.round(win.x), Math.round(win.y + win.h / 2) - 1, Math.round(win.w), 2);
  }
  if (env.rain > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(win.x, win.y, win.w, win.h);
    ctx.clip();
    rain(ctx, W, H, t, env.rain);
    ctx.restore();
  }

  // Al fondo del tablero: el plano del LZ 20 apoyado contra el muro
  blueprint(ctx, L.plan.x, L.plan.y, L.plan.w, v.back + S * 0.02);
  if (env.doom) {
    // el plano: chamuscado, con una esquina menos
    const bx = L.plan.x;
    const by = L.plan.y;
    const bw = L.plan.w;
    const bh = v.back + S * 0.02 - by;
    ctx.fillStyle = g(0.03 + 0.1 * env.daylight);
    ctx.beginPath();
    ctx.moveTo(bx + bw * 0.6, by - 3);
    ctx.lineTo(bx + bw * 0.68, by + bh * 0.16);
    ctx.lineTo(bx + bw * 0.78, by + bh * 0.1);
    ctx.lineTo(bx + bw * 0.84, by + bh * 0.3);
    ctx.lineTo(bx + bw * 0.93, by + bh * 0.26);
    ctx.lineTo(bx + bw * 1.05, by + bh * 0.5);
    ctx.lineTo(bx + bw * 1.05, by - 3);
    ctx.fill();
    ctx.fillStyle = g(0.02);
    for (const [u, w2, r] of [[0.25, 0.7, 0.13], [0.55, 0.45, 0.09], [0.12, 0.25, 0.07], [0.7, 0.85, 0.1]]) {
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.ellipse(bx + bw * u, by + bh * w2, bw * r, bw * r * 0.7, 0.4, 0, 7);
      ctx.fill();
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.ellipse(bx + bw * u, by + bh * w2, bw * r * 1.5, bw * r, 0.4, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    rubble(ctx, v, W, 22, 3.3);
  }
  // planos enrollados
  for (let i = 0; i < 2; i++) {
    const y = deskY(v, 0.07 + i * 0.035);
    const x0 = L.rolls.x + W * i * 0.03;
    const len = L.rolls.len;
    const rr = Math.max(2, S * 0.011);
    const rg = ctx.createLinearGradient(0, y - rr, 0, y + rr);
    rg.addColorStop(0, g(0.95));
    rg.addColorStop(1, g(0.3));
    ctx.fillStyle = g(0);
    ctx.fillRect(x0 + 2, y + rr, len, 2);
    ctx.fillStyle = rg;
    ctx.fillRect(x0, y - rr, len, rr * 2);
    ctx.fillStyle = g(0.1);
    ctx.beginPath();
    ctx.ellipse(x0 + len, y, rr * 0.5, rr, 0, 0, 7);
    ctx.fill();
  }

  if (env.doom) {
    // el despertador, tumbado y parado a la hora en que pasó
    ctx.save();
    ctx.translate(L.clock.x, L.clock.y - L.clock.r * 0.85);
    ctx.rotate(1.25);
    clock(ctx, 0, L.clock.r * 0.85, L.clock.r, fx.hour, 17);
    ctx.restore();
  } else {
    fx.hour = env.hour;
    clock(ctx, L.clock.x, L.clock.y, L.clock.r, env.hour, env.still ? 0 : new Date().getSeconds());
  }

  computer(ctx, L, t, !!env.doom);
  {
    // el jarro: con un toque sube para un sorbo y vuelve; en reposo humea
    const k = (performance.now() / 1000 - fx.sip) / 1.3;
    const lift = !env.still && k > 0 && k < 1 ? Math.sin(k * Math.PI) : 0;
    const { x, y, r } = L.mug;
    if (lift > 0) shadow(ctx, x + r * 0.3, y, r * 1.3 * (1 - lift * 0.5), r * 0.3 * (1 - lift * 0.5));
    mug(ctx, x + lift * r * 0.8, y - lift * r * 3.2, r, lift > 0);
    if (!lift && !env.still && !env.doom) {
      ctx.fillStyle = g(0.95, 0, 0.5);
      for (let i = 0; i < 3; i++)
        for (let q = 0; q < 9; q++) {
          const rr = (q + ((t * 4 + i * 3) % 9)) / 9; // 0 al salir, 1 arriba
          if ((q + i) % 2 && rr > 0.5) continue;
          const px = x + (i - 1) * r * 0.45 + Math.sin(rr * 5 + t * 1.3 + i * 2) * r * 0.35 * (0.3 + rr);
          ctx.fillRect(Math.round(px), Math.round(y - r * 1.9 - rr * r * 2.6), 1, 1);
        }
    }
  }
  lamp(ctx, L.lamp, env.lamp);
  if (nk > 0 && nk < 1.2) {
    // la luz entra de golpe y baña todo el taller
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = `rgba(255,200,0,${(0.8 * (1 - nk / 1.2)).toFixed(3)})`;
    ctx.fillRect(-W, -H, W * 3, H * 3);
    ctx.restore();
  }
}
