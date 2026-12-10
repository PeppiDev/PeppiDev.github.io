// El viaje del LZ 20. El telégrafo de máquinas de la cabina fija la orden, y de ahí
// salen la velocidad con que pasa el valle por estribor, las nubes y las hélices.

/** Velocidad de cada orden, relativa a la marcha normal: para · lenta · media · toda. */
export const ORDERS = [0, 0.45, 1, 1.9] as const;

export const voyage = {
  order: 2,
  dir: 1,
  /** posición de la manilla, que sigue a la orden con un poco de inercia */
  lever: 2,
  speed: 1,
  /** distancia recorrida, en segundos de marcha normal */
  dist: 0,
  /** giro acumulado de las hélices */
  prop: 0,
  last: -1,
};

/** Siguiente orden: sube hasta "toda" y vuelve a bajar hasta "para". */
export function ring() {
  if (voyage.order + voyage.dir < 0 || voyage.order + voyage.dir >= ORDERS.length) voyage.dir = -voyage.dir;
  voyage.order += voyage.dir;
  return ORDERS[voyage.order];
}

export function advance(t: number) {
  if (voyage.last < 0) {
    voyage.last = t;
    voyage.dist = t;
  }
  const dt = Math.min(0.25, Math.max(0, t - voyage.last));
  voyage.last = t;
  voyage.lever += (voyage.order - voyage.lever) * Math.min(1, dt * 10);
  // la nave tarda en ganar y perder marcha
  voyage.speed += (ORDERS[voyage.order] - voyage.speed) * Math.min(1, dt * 0.6);
  voyage.dist += dt * voyage.speed;
  voyage.prop += dt * 31 * (0.12 + 0.88 * voyage.speed);
}
