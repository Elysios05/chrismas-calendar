// Vidéo 11 — « Touche-les… ils réagissent » (promo des nouveautés du 2 déc) : le monde final, vivant.
// Actes : 1. l'accroche sur Saint-Nicolas et son âne, qu'on touche · 2. une suite de touchers (chorale, patineur,
// renard, carrousel, lutins, Père Noël), un plan court chacun, coupé juste avant le doigt · 3. Pingou annonce le
// programme du jour · 4. l'appel. Rushes : vivant (plan « vivant » de filmer.mjs), matin.
import { AbsoluteFill } from "remotion";
import { Bloc, Bruit, Fin, HAUT_SUR, Pastille, Plan, Titre } from "../commun";
import M from "../rushes/matin.json";
import V from "../rushes/vivant.json";
import { Encart } from "./promo-commun";

/** [scène du rush, pastille] : chaque plan commence 9 images avant le toucher */
const TOUCHERS = [
  ["chorale", "La chorale chante"],
  ["patineur", "Pirouette !"],
  ["renard", "Le renard file"],
  ["carrousel", "Le carrousel s'emballe"],
  ["lutin", "Les lutins sautent"],
  ["pere-noel", "Oh oh oh !"],
] as const;
const DT = 42;
export const D = { accroche: 66, touchers: DT * TOUCHERS.length, pingou: 66, fin: 96 };
const de = (() => { let t = 0; const o: Record<string, number> = {}; for (const [k, v] of Object.entries(D)) { o[k] = t; t += v; } o.total = t; return o; })();
export const DUREE_VIVANT = de.total;
const marque = (n: string) => (V as Record<string, number>)[n];

export const Vivant = () => (
  <AbsoluteFill style={{ backgroundColor: "#fff" }}>
    {/* 1. accroche : on touche Saint-Nicolas, il fait coucou */}
    <Bloc de={de.accroche} duree={D.accroche} nom="Accroche">
      <Plan rush="vivant" debut={V["nicolas-tap"] - 16} images={D.accroche} zoom={[1.12, 1.22]} origine="50% 44%" impact={false} />
      <Titre lignes={["Touche-les…"]} />
      <Titre lignes={["…ils *réagissent* 👆"]} y={HAUT_SUR + 130} retard={14} />
      <Pastille texte="Saint-Nicolas et son âne" y={1240} retard={24} />
    </Bloc>

    {/* 2. les touchers */}
    {TOUCHERS.map(([scene, nom], i) => (
      <Bloc key={scene} de={de.touchers + i * DT} duree={DT} nom={nom}>
        <Plan rush="vivant" debut={marque(`${scene}-tap`) - 9} images={DT} zoom={[1.12, 1.2]} origine="50% 44%" />
        <Pastille texte={nom} retard={2} />
      </Bloc>
    ))}

    {/* 3. Pingou annonce le programme du jour */}
    <Bloc de={de.pingou} duree={D.pingou} nom="Pingou">
      <Plan rush="matin" debut={M.conseil + 4} images={96} vitesse={96 / D.pingou} zoom={[1.16, 1.2]} origine="50% 0%" />
      <Encart rush="matin" debut={M.conseil + 4} images={96} vitesse={96 / D.pingou} srcY={1690} h={215} y={1060} retard={2} />
      <Titre lignes={["Pingou annonce", "le *programme* du jour."]} />
    </Bloc>

    {/* 4. l'appel */}
    <Bloc de={de.fin} duree={D.fin} nom="Fin">
      <Fin accroche={["Fais-le pour", "ta *moitié*."]} />
    </Bloc>

    <Bruit nom="tap" a={16} volume={0.5} />
    <Bruit nom="jingle" a={18} volume={0.35} />
    {TOUCHERS.map(([scene], i) => <Bruit key={scene} nom={i % 2 ? "pop" : "tap"} a={de.touchers + i * DT + 9} volume={0.5} />)}
    <Bruit nom="notify" a={de.pingou + 2} volume={0.5} />
    <Bruit nom="jingle" a={de.fin} volume={0.5} />
  </AbsoluteFill>
);
