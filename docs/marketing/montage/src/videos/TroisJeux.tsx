// Vidéo 7 — « 3 jeux à faire à distance » (script S8, refait avec les jeux filmés : luge, flocons, tri).
// Actes : 1. l'accroche en pleine partie · 2. une case s'ouvre, puis les trois jeux (une pastille numérotée,
// deux plans chacun) · 3. « chacun joue chez soi, et bat le score de l'autre » · 4. l'appel (carte de fin).
import { AbsoluteFill } from "remotion";
import { Bloc, Bruit, Fin, HAUT_SUR, Pastille, Plan, T, Titre } from "../commun";
import F from "../rushes/flocons.json";
import L from "../rushes/luge.json";
import R from "../rushes/tri.json";

// deux plans par jeu : [début après le lancement du jeu, glissement horizontal (px), zoom] ; le glissement (avec
// assez de zoom pour ne pas découvrir le bord) ramène vers le centre un joueur parti à droite, sous les boutons de TikTok
const JEUX = [
  { rush: "luge", m: L, numero: "1", nom: "La descente en luge", plans: [[72, 0, 1.12], [5, -250, 1.5]] },
  { rush: "flocons", m: F, numero: "2", nom: "Attrape-flocons", plans: [[0, -230, 1.45], [120, -200, 1.4]] },
  { rush: "tri", m: R, numero: "3", nom: "Le tri des cadeaux", plans: [[70, 0, 1.12], [150, 0, 1.1]] },
] as const;
const P1 = 57;
const DJ = 114;
export const D = { accroche: 60, case: 36, jeux: DJ * JEUX.length, regle: 84, fin: 96 };
const de = (() => { let t = 0; const o: Record<string, number> = {}; for (const [k, v] of Object.entries(D)) { o[k] = t; t += v; } o.total = t; return o; })();
export const DUREE_TROIS_JEUX = de.total;

export const TroisJeux = () => (
  <AbsoluteFill style={{ backgroundColor: "#fff" }}>
    {/* 1. accroche : déjà dans la tempête */}
    <Bloc de={de.accroche} duree={D.accroche} nom="Accroche">
      <Plan rush="flocons" debut={F.jeu + 70} images={D.accroche} zoom={[1.1, 1.15]} origine="50% 100%" impact={false} />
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
        <Bloc de={0} duree={P1} nom="plan 1">
          <Plan rush={j.rush} debut={j.m.jeu + j.plans[0][0]} images={P1} zoom={[j.plans[0][2], j.plans[0][2] + 0.05]}
            origine={j.rush === "tri" ? "50% 60%" : "50% 85%"}
            glisse={[j.plans[0][1], 0, j.plans[0][1], 0]} />
        </Bloc>
        <Bloc de={P1} duree={DJ - P1} nom="plan 2">
          <Plan rush={j.rush} debut={j.m.jeu + j.plans[1][0]} images={DJ - P1} zoom={[j.plans[1][2], j.plans[1][2] + 0.05]}
            origine={j.rush === "tri" ? "50% 60%" : "50% 85%"} glisse={[j.plans[1][1], 0, j.plans[1][1], 0]} />
        </Bloc>
        <Pastille numero={j.numero} texte={j.nom} retard={2} />
      </Bloc>
    ))}

    {/* 3. la règle */}
    <Bloc de={de.regle} duree={D.regle} nom="Chacun chez soi">
      <Plan rush="tri" debut={R.jeu + 200} images={D.regle / 2} vitesse={0.5} zoom={[1.2, 1.32]} origine="50% 60%" />
      <Titre lignes={["Chacun joue", "chez soi…"]} />
      <Titre lignes={["…et bat le *score*", "de l'autre."]} y={HAUT_SUR + 250} retard={26} />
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
