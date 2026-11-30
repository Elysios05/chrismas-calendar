// Vidéo 6 — « Case 1 ouverte » (script S5, à poster le 1er décembre).
// Actes : 1. l'accroche « 1er décembre » sur la case 1 qu'on touche · 2. la case s'ouvre, le quiz joué ·
// 3. la carte des montagnes, « tu avances sur la route » · 4. « les cases passées se rattrapent », puis l'appel.
import { AbsoluteFill } from "remotion";
import { Bloc, Bruit, Fin, HAUT_SUR, Pastille, Plan, T, Titre } from "../commun";
import Q from "../rushes/quiz.json";
import Z from "../rushes/zones.json";

export const D = { accroche: 60, fenetre: 36, quiz: 120, route: 66, rattrapage: 75, fin: 96 };
const de = (() => { let t = 0; const o: Record<string, number> = {}; for (const [k, v] of Object.entries(D)) { o[k] = t; t += v; } o.total = t; return o; })();
export const DUREE_CASE1 = de.total;
const REPONSE = (Q.reponse ?? Q.jeu + 20) - Q.jeu;

export const Case1 = () => (
  <AbsoluteFill style={{ backgroundColor: "#fff" }}>
    {/* 1. accroche : le monde, la case 1 qu'on touche */}
    <Bloc de={de.accroche} duree={D.accroche} nom="1er décembre">
      <Plan rush="quiz" debut={0} images={Q.fenetre - 6} vitesse={(Q.fenetre - 6) / D.accroche} zoom={[1.2, 1.45]} origine="50% 52%" impact={false} />
      <Titre lignes={["*1er* décembre.", "Première case."]} taille={T.titre + 8} y={HAUT_SUR + 30} />
    </Bloc>

    {/* 2. la case s'ouvre, puis le quiz */}
    <Bloc de={de.fenetre} duree={D.fenetre} nom="La case 1">
      <Plan rush="quiz" debut={Q.fenetre} images={Q.jeu - Q.fenetre} vitesse={(Q.jeu - Q.fenetre) / D.fenetre} zoom={[1.1, 1.18]} origine="50% 45%" />
      <Pastille numero="1" texte="Case du 1er décembre" retard={2} y={900} />
    </Bloc>
    <Bloc de={de.quiz} duree={D.quiz} nom="Le quiz">
      <Plan rush="quiz" debut={Q.jeu} images={D.quiz} zoom={[1.04, 1.1]} origine="50% 40%" />
      <Titre lignes={["Quiz : est-ce que", "tu me *connais* ?"]} y={HAUT_SUR + 110} retard={2} />
    </Bloc>

    {/* 3. la carte */}
    <Bloc de={de.route} duree={D.route} nom="La route">
      <Plan rush="zones" debut={Z.montagnes} images={D.route} zoom={[1, 1.08]} />
      <Titre lignes={["Et tu avances", "sur la *route*."]} />
    </Bloc>

    {/* 4. pas trop tard */}
    <Bloc de={de.rattrapage} duree={D.rattrapage} nom="Pas trop tard">
      <Plan rush="zones" debut={Z.village} images={D.rattrapage - 9} vitesse={(D.rattrapage - 9) / D.rattrapage} zoom={[1.04, 1.12]} />
      <Titre lignes={["Il n'est pas trop tard :"]} taille={T.etiquette} />
      <Titre lignes={["les cases passées", "se *rattrapent*."]} y={HAUT_SUR + 150} retard={10} />
    </Bloc>

    <Bloc de={de.fin} duree={D.fin} nom="Fin">
      <Fin accroche={["Crée le vôtre", "pour ta moitié."]} />
    </Bloc>

    <Bruit nom="tap" a={Math.round(Q.tap * D.accroche / (Q.fenetre - 6))} />
    <Bruit nom="open" a={Math.round(Q.tap * D.accroche / (Q.fenetre - 6)) + 6} volume={0.5} />
    <Bruit nom="pop" a={de.fenetre + 2} volume={0.45} />
    <Bruit nom="good" a={de.quiz + REPONSE + 2} volume={0.5} />
    <Bruit nom="whoosh" a={de.route} volume={0.4} />
    <Bruit nom="unlock" a={de.rattrapage + 12} volume={0.45} />
    <Bruit nom="jingle" a={de.fin} volume={0.5} />
  </AbsoluteFill>
);
