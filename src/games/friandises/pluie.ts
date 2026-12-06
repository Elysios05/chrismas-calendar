/**
 * Règles du duel, sans affichage : la pluie (tirée d'une graine) et le décompte des points.
 *
 * Repères : x de 0 à 1000 (largeur du terrain), t en ms depuis le début de la manche.
 * Une friandise apparaît à `t0` en haut et touche la ligne des hottes à `t0 + chute`.
 *
 * Décompte (identique en direct et contre un fantôme) : pour chaque friandise, la PREMIÈRE
 * hotte qui la touche la garde ; l'étoile ne compte que si les deux hottes l'ont touchée ;
 * les points d'une friandise sont multipliés par la série en cours (voir `decompter`).
 */

import type { Who } from "../../core/contracts";
import { creerAlea } from "../shared/alea";
import type { FriandisesContent, TypeFriandise } from "../../data/games/friandises-jour6";

/**
 * `x` : abscisse où la friandise franchit la ligne des hottes ; `dx` : dérive due au vent sur toute
 * la chute (elle tombe en biais : à la fraction `frac` de sa chute elle est en `x + dx * (frac - LIGNE)`).
 */
export type Friandise = { id: string; x: number; dx: number; t0: number; chute: number; type: TypeFriandise };
export type Prise = { id: string; t: number };
/** Ce qu'un joueur dépose à la fin d'une manche */
export type CoupManche = { m: number; prises: Prise[]; trace: number[]; direct: boolean };

/** Hauteur de la ligne des hottes (fraction de la chute) et demi-largeur d'une hotte */
export const LIGNE = 0.86;
export const DEMI_HOTTE = 62;
/** Pas d'échantillonnage de la trace (position de la hotte), en ms */
export const PAS_TRACE = 100;

/** Vitesse maximale de la hotte (unités de terrain par seconde) : elle rejoint le doigt, sans téléportation */
export const VITESSE_HOTTE = 1250;
/** Série : multiplicateur ×2 après 5 friandises d'affilée, ×3 après 10, ×4 après 15 (max) */
export const PALIER_SERIE = 5;
export const MULT_MAX = 4;
export const multiplicateur = (serie: number) => Math.min(MULT_MAX, 1 + Math.floor(serie / PALIER_SERIE));
/** Le pain d'épices est rare, vaut cher, et tombe beaucoup plus vite */
const CHUTE_PAIN = 0.58;

/**
 * Durcissement (6 déc, demande d'Alexandre : « beaucoup trop simple ») : pluie plus dense et plus
 * rapide qui accélère nettement, beaucoup plus de charbon et qui coûte cher, pain d'épices rare et
 * précieux. Appliqué par-dessus le contenu, pour ne rien changer au format des données.
 */
export function durcir(c: FriandisesContent): FriandisesContent {
  return {
    ...c,
    intervalleDebut: 0.5,
    intervalleFin: 0.22,
    chuteDebut: 2.9,
    chuteFin: 1.45,
    frequences: { sucre: 30, papillote: 27, pain: 7, charbon: 28, etoile: 8 },
    points: { ...c.points, pain: 5, charbon: -3 },
    ralentissement: 2,
  };
}

/** Le vent (−1 à 1) à l'instant t : des rafales de 3 à 6 s, de plus en plus fortes */
function souffle(graine: number, duree: number): (t: number) => number {
  const a = creerAlea(graine);
  const rafales: { t: number; v: number }[] = [];
  for (let t = 0; t < duree + 6000; t += 3000 + a.reel() * 3000) {
    const force = Math.min(1, Math.max(0, (t / duree - 0.1) * 1.6));
    rafales.push({ t, v: (a.reel() < 0.5 ? -1 : 1) * (0.35 + 0.65 * a.reel()) * force });
  }
  return (t) => {
    let i = 0;
    while (i + 1 < rafales.length && rafales[i + 1].t <= t) i++;
    const r = rafales[i], s = rafales[i + 1] ?? r;
    // transition douce sur 800 ms vers la rafale suivante
    const k = Math.min(1, Math.max(0, (t - (s.t - 800)) / 800));
    return r.v + (s.v - r.v) * k;
  };
}

/** Vent affiché à l'écran pour la manche m (même tirage que la pluie) */
export const ventManche = (c: FriandisesContent, m: number) => souffle(c.graine * 7 + m * 13, c.secondes * 1000);

export const idManche = (qui: Who, m: number) => `manche:${qui}:${m}`;

export function pluie(c: FriandisesContent, m: number): Friandise[] {
  const a = creerAlea(c.graine + m * 101);
  const duree = c.secondes * 1000;
  const vent = ventManche(c, m);
  const total = Object.values(c.frequences).reduce((s, v) => s + v, 0);
  const tirerType = (): TypeFriandise => {
    let r = a.reel() * total;
    for (const [type, f] of Object.entries(c.frequences) as [TypeFriandise, number][]) { if ((r -= f) < 0) return type; }
    return "sucre";
  };
  // dérive du vent, bornée pour que la friandise parte d'un point visible
  const deriver = (x: number, t: number) => {
    const dx = vent(t) * 320;
    const depart = x - dx * LIGNE;
    const borne = Math.max(30, Math.min(970, depart));
    return Math.round((x - borne) / LIGNE);
  };
  const l: Friandise[] = [];
  let n = 0;
  let t = 900;
  let x = 500;
  for (;;) {
    const avance = Math.min(1, t / duree);
    // accélération nette : la fin de manche est bien plus rapide que le début
    const k = Math.pow(avance, 0.8);
    let chute = (c.chuteDebut + (c.chuteFin - c.chuteDebut) * k) * 1000;
    // on s'arrête quand la friandise n'aurait plus le temps d'arriver en bas
    if (t + chute * LIGNE > duree) break;
    const ecart = 300 + 500 * avance;
    x += (a.reel() * 2 - 1) * ecart;
    while (x < 60 || x > 940) x = x < 60 ? 120 - x : 1880 - x;
    x = Math.round(x);
    const type = tirerType();
    if (type === "pain") chute *= CHUTE_PAIN;
    l.push({ id: `${m}:${n++}`, x, dx: deriver(x, t), t0: Math.round(t), chute: Math.round(chute), type });
    // piège (après le premier quart) : un charbon qui tombe juste à côté d'une bonne friandise,
    // un poil après elle : on l'attrape du bon côté de la hotte, puis on s'écarte aussitôt
    if (avance > 0.22 && type !== "charbon" && type !== "etoile" && a.reel() < 0.25 + 0.3 * avance) {
      const cote = x < 160 ? 1 : x > 840 ? -1 : a.reel() < 0.5 ? -1 : 1;
      const xc = Math.round(x + cote * (70 + a.reel() * 40));
      const retard = 220 + a.reel() * 260;
      const chuteC = Math.round((c.chuteDebut + (c.chuteFin - c.chuteDebut) * k) * 1000);
      const t0c = Math.round(t + chute * LIGNE + retard - chuteC * LIGNE);
      if (t0c + chuteC * LIGNE < duree) l.push({ id: `${m}:${n++}`, x: xc, dx: deriver(xc, t0c), t0: t0c, chute: chuteC, type: "charbon" });
    }
    t += (c.intervalleDebut + (c.intervalleFin - c.intervalleDebut) * k) * 1000 * (0.7 + a.reel() * 0.6);
  }
  return l;
}

export type Decompte = {
  points: Record<Who, number>;
  /** Friandises gardées par chacun (hors charbon et étoiles) */
  gardees: Record<Who, number>;
  charbons: Record<Who, number>;
  /** Étoiles attrapées à deux */
  etoiles: number;
  /** Série en cours et meilleure série de chacun */
  serie: Record<Who, number>;
  serieMax: Record<Who, number>;
};

/** Instant où la friandise franchit la ligne des hottes */
export const tLigne = (f: Friandise) => f.t0 + f.chute * LIGNE;

/**
 * Décompte, dans l'ordre où les friandises arrivent en bas (`jusqua` : on ignore celles qui ne sont
 * pas encore arrivées, pour l'affichage en cours de manche).
 * Série fragile : chaque friandise gardée fait monter ta série (et son multiplicateur) ; un charbon
 * attrapé remet TA série à zéro, une friandise que personne n'attrape remet à zéro celle de chacun.
 */
export function decompter(c: FriandisesContent, l: Friandise[], prises: Record<Who, Prise[]>, jusqua = Infinity): Decompte {
  const d: Decompte = {
    points: { alexandre: 0, flavie: 0 },
    gardees: { alexandre: 0, flavie: 0 },
    charbons: { alexandre: 0, flavie: 0 },
    etoiles: 0,
    serie: { alexandre: 0, flavie: 0 },
    serieMax: { alexandre: 0, flavie: 0 },
  };
  const qui = new Map<string, { a?: number; f?: number }>();
  for (const p of prises.alexandre) { const e = qui.get(p.id) ?? {}; e.a = Math.min(e.a ?? Infinity, p.t); qui.set(p.id, e); }
  for (const p of prises.flavie) { const e = qui.get(p.id) ?? {}; e.f = Math.min(e.f ?? Infinity, p.t); qui.set(p.id, e); }
  const ordre = l.filter((f) => tLigne(f) <= jusqua).sort((x, y) => tLigne(x) - tLigne(y));
  for (const f of ordre) {
    const e = qui.get(f.id);
    if (f.type === "etoile") {
      if (e?.a !== undefined && e.f !== undefined) {
        d.etoiles++;
        d.points.alexandre += c.points.etoile;
        d.points.flavie += c.points.etoile;
      }
      continue;
    }
    if (!e) {
      // personne ne l'a attrapée : le charbon tombe sans dommage, une friandise perdue casse les séries
      if (f.type !== "charbon") { d.serie.alexandre = 0; d.serie.flavie = 0; }
      continue;
    }
    // la première hotte garde la friandise (égalité : Alexandre, au hasard fixe)
    const gagnant: Who = e.f === undefined || (e.a !== undefined && e.a <= e.f) ? "alexandre" : "flavie";
    if (f.type === "charbon") {
      // on ne descend jamais sous zéro : le charbon coûte cher, mais ne creuse pas de trou
      d.points[gagnant] = Math.max(0, d.points[gagnant] + c.points.charbon);
      d.charbons[gagnant]++;
      d.serie[gagnant] = 0;
    } else {
      d.points[gagnant] += c.points[f.type] * multiplicateur(d.serie[gagnant]);
      d.gardees[gagnant]++;
      d.serie[gagnant]++;
      d.serieMax[gagnant] = Math.max(d.serieMax[gagnant], d.serie[gagnant]);
    }
  }
  return d;
}
