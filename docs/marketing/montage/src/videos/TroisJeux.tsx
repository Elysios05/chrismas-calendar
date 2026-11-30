// Vidéo 7 — « 3 jeux à faire à distance » (script S8, refait avec les jeux filmés : luge, flocons, tri).
// Actes : 1. l'accroche en pleine partie · 2. une case s'ouvre, puis les trois jeux (une pastille numérotée,
// deux plans chacun) · 3. « chacun joue chez soi, et bat le score de l'autre » · 4. l'appel (carte de fin).
import { AbsoluteFill } from "remotion";
import { Bloc, Bruit, Fin, HAUT_SUR, Pastille, Plan, T, Titre } from "../commun";
import F from "../rushes/flocons.json";
import L from "../rushes/luge.json";
import R from "../rushes/tri.json";

const JEUX = [
  { rush: "luge", m: L, numero: "1", nom: "La descente en luge", plans: [[20, 57], [110, 57]] },
  { rush: "flocons", m: F, numero: "2", nom: "Attrape-flocons", plans: [[25, 57], [115, 57]] },
  { rush: "tri", m: R, numero: "3", nom: "Le tri des cadeaux", plans: [[20, 57], [105, 57]] },
] as const;
const DJ = 114;
export const D = { accroche: 60, case: 36, jeux: DJ * JEUX.length, regle: 84, fin: 96 };
const de = (() => { let t = 0; const o: Record<string, number> = {}; for (const [k, v] of Object.entries(D)) { o[k] = t; t += v; } o.total = t; return o; })();
export const DUREE_TROIS_JEUX = de.total;

export const TroisJeux = () => (
  <AbsoluteFill style={{ backgroundColor: "#fff" }}>
    {/* 1. accroche : déjà dans la tempête */}
    <Bloc de={de.accroche} duree={D.accroche} nom="Accroche">
      <Plan rush="flocons" debut={F.jeu + 60} images={D.accroche} zoom={[1.25, 1.35]} origine="50% 100%" impact={false} />
      <Titre lignes={["*3 jeux*"]} taille={T.affiche} y={HAUT_SUR + 20} />
      <Titre lignes={["pour jouer à deux", "quand t'es à 800 km"]} y={HAUT_SUR + 170} retard={5} />
    </Bloc>

    {/* 2. une case s'ouvre (l'atelier des lutins), puis les trois jeux */}
    <Bloc de={de.case} duree={D.case} nom="Une case s'ouvre">
      <Plan rush="tri" debut={R.tap} images={R.fenetre - R.tap} vitesse={(R.fenetre - R.tap) / D.case} zoom={[1.3, 1.5]} origine="55% 52%" />
      <Titre lignes={["Une case,", "un *jeu*."]} />
    </Bloc>
    {JEUX.map((j, i) => (
      <Bloc key={j.rush} de={de.jeux + i * DJ} duree={DJ} nom={`Jeu ${j.numero} : ${j.nom}`}>
        <Bloc de={0} duree={j.plans[0][1]} nom="plan 1">
          <Plan rush={j.rush} debut={j.m.jeu + j.plans[0][0]} images={j.plans[0][1]} zoom={[1.12, 1.2]} origine="50% 100%" />
        </Bloc>
        <Bloc de={j.plans[0][1]} duree={DJ - j.plans[0][1]} nom="plan 2">
          <Plan rush={j.rush} debut={j.m.jeu + j.plans[1][0]} images={DJ - j.plans[0][1]} zoom={[1.3, 1.38]} origine="50% 70%" />
        </Bloc>
        <Pastille numero={j.numero} texte={j.nom} retard={2} />
      </Bloc>
    ))}

    {/* 3. la règle */}
    <Bloc de={de.regle} duree={D.regle} nom="Chacun chez soi">
      <Plan rush="tri" debut={R.jeu + 140} images={D.regle / 2} vitesse={0.5} zoom={[1.2, 1.32]} origine="50% 60%" />
      <Titre lignes={["Chacun joue", "chez soi…"]} />
      <Titre lignes={["…et bat le *score*", "de l'autre."]} y={HAUT_SUR + 230} retard={26} />
    </Bloc>

    {/* 4. l'appel */}
    <Bloc de={de.fin} duree={D.fin} nom="Fin">
      <Fin accroche={["Tag ta *moitié*."]} />
    </Bloc>

    <Bruit nom="tap" a={de.case + 2} />
    <Bruit nom="open" a={de.case + 8} volume={0.5} />
    {JEUX.map((j, i) => <Bruit key={j.rush} nom="pop" a={de.jeux + i * DJ + 2} volume={0.5} />)}
    <Bruit nom="win" a={de.regle + 30} volume={0.45} />
    <Bruit nom="jingle" a={de.fin} volume={0.5} />
  </AbsoluteFill>
);
