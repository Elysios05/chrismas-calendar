/**
 * Fondus à puissance constante (« equal power ») : le gain suit sin(θ·π/2), θ allant de 0 à 1.
 * Deux morceaux croisés (l'un monte, l'autre descend sur la même durée) gardent une puissance
 * totale constante : ni trou ni bosse de volume au milieu du fondu.
 * Un fondu peut être inversé en cours de route : on repart de la position actuelle,
 * et la durée restante est proportionnelle au chemin à parcourir.
 */
import type * as ToneNS from "tone";

const STEPS = 24;

/** Programme un fondu vers `target` (0 ou 1) ; renvoie l'heure de fin */
export function equalPowerFade(p: ToneNS.Param<"gain">, target: 0 | 1, at: number, fullDur: number): number {
  const g = Math.max(0, Math.min(1, p.getValueAtTime(at)));
  p.cancelScheduledValues(at);
  p.setValueAtTime(g, at);
  const from = (Math.asin(g) * 2) / Math.PI;
  const dur = Math.abs(target - from) * fullDur;
  if (dur < 0.02) {
    p.linearRampToValueAtTime(target, at + 0.02);
    return at + 0.02;
  }
  for (let i = 1; i <= STEPS; i++) {
    const th = from + ((target - from) * i) / STEPS;
    p.linearRampToValueAtTime(Math.sin((th * Math.PI) / 2), at + (dur * i) / STEPS);
  }
  return at + dur;
}
