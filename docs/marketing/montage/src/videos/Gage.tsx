// Vidéo 10 — « Le perdant a un gage 😈 » (promo des nouveautés du 2 déc) : la journée d'un jeu à score.
// Actes : 1. l'accroche sur la récompense (le bon pour un massage reçu) · 2. 7 h, la notification ; Pingou annonce
// le jeu du jour · 3. la luge (vraiment dure), le tri, chacun bat le score de l'autre · 4. minuit : le perdant écrit
// son gage · 5. l'appel (carte de fin). Rushes : matin, luge-dure, tri-gage, vivant (la nuit), gage, gage-recu.
import { AbsoluteFill } from "remotion";
import { Bloc, Bruit, Fin, HAUT_SUR, Plan, T, Titre } from "../commun";
import G from "../rushes/gage.json";
import GR from "../rushes/gage-recu.json";
import LC from "../rushes/luge-chute.json";
import L from "../rushes/luge-dure.json";
import M from "../rushes/matin.json";
import R from "../rushes/tri-gage.json";
import V from "../rushes/vivant.json";
import { Encart, Notification } from "./promo-commun";

export const D = { accroche: 66, notif: 66, pingou: 60, luge: 90, tri: 54, minuit: 54, ecrire: 96, fin: 96 };
const de = (() => { let t = 0; const o: Record<string, number> = {}; for (const [k, v] of Object.entries(D)) { o[k] = t; t += v; } o.total = t; return o; })();
export const DUREE_GAGE = de.total;

// le cadre du gage dans le panneau des règles (case 22) : centré sur lui, remonté au-dessus de la légende TikTok
const CADRE_GAGE = { zoom: [1.3, 1.36] as [number, number], origine: "50% 72%", glisse: [0, -150, 0, -150] as [number, number, number, number] };
// vitesse de l'annonce de Pingou : la ligne s'écrit entièrement pendant le plan
const ANNONCE = M.conseil + 4;

export const Gage = () => (
  <AbsoluteFill style={{ backgroundColor: "#fff" }}>
    {/* 1. accroche : le gage reçu */}
    <Bloc de={de.accroche} duree={D.accroche} nom="Accroche">
      {/* serré sur le mot reçu (centre du cadre du gage : 42 % 71 % de l'image), remonté au milieu de l'écran */}
      <Plan rush="gage-recu" debut={GR.panneau + 20} images={D.accroche} impact={false} zoom={[1.55, 1.6]} origine="42% 71%" glisse={[0, -330, 0, -330]} />
      <Titre lignes={["Le perdant", "a un *gage* 😈"]} taille={T.affiche} y={HAUT_SUR + 30} />
    </Bloc>

    {/* 2. 7 h : la notification, puis Pingou annonce le jeu du jour */}
    <Bloc de={de.notif} duree={D.notif} nom="7 h">
      <Plan rush="matin" debut={8} images={D.notif} zoom={[1.16, 1.22]} origine="50% 0%" />
      <Notification retard={6} titre="🐧 Case 22 ouverte !" corps="🎁 Tri des cadeaux. Fais ton meilleur score… Camille devra le battre 😏" />
      <Titre lignes={["Chaque matin", "à *7 h*."]} y={HAUT_SUR + 330} retard={20} />
    </Bloc>
    <Bloc de={de.pingou} duree={D.pingou} nom="Pingou annonce">
      <Plan rush="matin" debut={ANNONCE} images={96} vitesse={96 / D.pingou} zoom={[1.16, 1.2]} origine="50% 0%" />
      <Encart rush="matin" debut={ANNONCE} images={96} vitesse={96 / D.pingou} srcY={1690} h={215} y={1060} retard={2} />
      <Titre lignes={["Pingou annonce", "le *jeu* du jour."]} />
    </Bloc>

    {/* 3. on joue : la luge (durcie), le tri */}
    <Bloc de={de.luge} duree={D.luge} nom="Luge">
      <Bloc de={0} duree={42} nom="luge : la descente">
        <Plan rush="luge-dure" debut={L.jeu + 215} images={42} zoom={[1.15, 1.2]} origine="50% 100%" />
      </Bloc>
      {/* 40 s plus loin, le pilote automatique a fini dans la poudreuse */}
      <Bloc de={42} duree={48} nom="luge : dans la poudreuse">
        <Plan rush="luge-chute" debut={LC.jeu + 20} images={48} zoom={[1.3, 1.36]} origine="50% 57%" glisse={[0, 60, 0, 60]} />
      </Bloc>
      <Titre lignes={["La luge ?", "*Vraiment* dure. 😅"]} />
    </Bloc>
    <Bloc de={de.tri} duree={D.tri} nom="Tri">
      <Plan rush="tri-gage" debut={R.jeu + 120} images={D.tri} zoom={[1.15, 1.2]} origine="50% 60%" />
      <Titre lignes={["Chacun bat", "le *score* de l'autre."]} />
    </Bloc>

    {/* 4. minuit : la compétition s'arrête, le perdant écrit son gage */}
    <Bloc de={de.minuit} duree={D.minuit} nom="Minuit">
      <Plan rush="vivant" debut={V.nuit + 10} images={D.minuit} zoom={[1.1, 1.18]} origine="50% 44%" />
      <Titre lignes={["À *minuit*, le perdant", "écrit un petit mot 💌"]} />
    </Bloc>
    <Bloc de={de.ecrire} duree={D.ecrire} nom="Le gage">
      <Plan rush="gage" debut={G.frappe - 4} images={Math.round(D.ecrire * 1.4)} vitesse={1.4} {...CADRE_GAGE} />
      <Titre lignes={["Le 22 ? Un bon", "pour un *massage* 💆"]} />
    </Bloc>

    {/* 5. l'appel */}
    <Bloc de={de.fin} duree={D.fin} nom="Fin">
      <Fin accroche={["Fais-le pour", "ta *moitié*."]} />
    </Bloc>

    <Bruit nom="notify" a={de.notif + 6} volume={0.6} />
    <Bruit nom="pop" a={de.pingou + 2} volume={0.45} />
    <Bruit nom="whoosh" a={de.luge} volume={0.4} />
    <Bruit nom="good" a={de.tri + 10} volume={0.4} />
    <Bruit nom="unlock" a={de.minuit + 4} volume={0.45} />
    <Bruit nom="pop" a={de.ecrire + Math.round((G.envoi - G.frappe + 4) / 1.4)} volume={0.55} />
    <Bruit nom="jingle" a={de.fin} volume={0.5} />
  </AbsoluteFill>
);
