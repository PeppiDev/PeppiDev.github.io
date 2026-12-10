// Una lámpara apagada cada tanto amaga con prender: dos chispazos cortos del filamento,
// lejos de su luz plena. Avisa que se puede tocar.

/** Cuánta luz da el amago en el instante t (0 casi siempre; como mucho ~0.2). */
export function flick(t: number) {
  const P = 9; // cada cuántos segundos, más o menos
  const i = Math.floor(t / P);
  const s = Math.sin(i * 91.7) * 43758.5453;
  const h = s - Math.floor(s);
  const p = t - i * P - h * 5; // en un momento distinto de cada ciclo
  if (p < 0 || p > 0.44) return 0;
  const a = p < 0.12 ? p / 0.12 : p < 0.2 ? 0 : (p - 0.2) / 0.24;
  return 0.2 * Math.sin(a * Math.PI) * (0.7 + 0.3 * h);
}
