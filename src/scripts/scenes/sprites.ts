// Piezas modeladas y sombreadas aparte. No traen color sino cantidades (R = luz, G = ámbar),
// en dos luces: de día y con la lámpara de noche. Las escenas las mezclan y después se traman.

export type Pair = [HTMLImageElement, HTMLImageElement];

export const load = (day: string, night = day): Pair => [day, night].map((src) => Object.assign(new Image(), { src })) as Pair;

export const ready = (...ps: Pair[]) => ps.every((p) => p.every((i) => i.complete && i.naturalWidth > 0));

/** Dibuja un recorte del sprite: la versión de noche debajo y la de día encima, según cuánta noche haya. */
export function sprite(ctx: CanvasRenderingContext2D, p: Pair, night: number, sx: number, sw: number, sh: number, dx: number, dy: number, dw: number, dh: number) {
  const smooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  if (night > 0) ctx.drawImage(p[1], sx, 0, sw, sh, dx, dy, dw, dh);
  if (night < 1) {
    ctx.globalAlpha = 1 - night;
    ctx.drawImage(p[0], sx, 0, sw, sh, dx, dy, dw, dh);
    ctx.globalAlpha = 1;
  }
  ctx.imageSmoothingEnabled = smooth;
}
