// Vidéo 8 — « Le pôle Nord la nuit » (vidéo d'ambiance, ≈ 15 s).
// Actes : 1. les aurores sur le pôle Nord · 2. le village du Père Noël, les lutins, la fabrique (plans recadrés
// dans le rush « pole », un plan de 7 s au pôle de nuit) · 3. le 24, le traîneau s'envole · 4. l'appel.
import { AbsoluteFill } from "remotion";
import { Bloc, Bruit, Fin, HAUT_SUR, Pastille, Plan, T, Titre } from "../commun";
import M from "../rushes/monde.json";
import P from "../rushes/pole.json";

/** plans tirés du rush « pole » : début (image du rush), durée, cadrage */
const PLANS = [
  { nom: "Les aurores", debut: 0, d: 60, zoom: [1, 1.08], origine: "50% 10%" },
  { nom: "Le village du Père Noël", debut: 60, d: 48, zoom: [1.5, 1.6], origine: "50% 55%" },
  { nom: "Les lutins au travail", debut: 108, d: 48, zoom: [1.9, 2.05], origine: "35% 60%" },
  { nom: "La fabrique de jouets", debut: 156, d: 51, zoom: [1.7, 1.8], origine: "65% 50%" },
] as const;
const ENVOL = 150;
export const D = { plans: PLANS.reduce((a, p) => a + p.d, 0), envol: ENVOL, fin: 96 };
export const DUREE_POLE_NORD = D.plans + D.envol + D.fin;
const debutPlan = (i: number) => PLANS.slice(0, i).reduce((a, p) => a + p.d, 0);
const VITESSE = (M.fin - M.arrivee) / ENVOL;

export const PoleNord = () => (
  <AbsoluteFill style={{ backgroundColor: "#17224a" }}>
    {PLANS.map((p, i) => (
      <Bloc key={p.nom} de={debutPlan(i)} duree={p.d} nom={p.nom}>
        <Plan rush="pole" debut={P.pole + p.debut} images={p.d} zoom={[p.zoom[0], p.zoom[1]]} origine={p.origine} impact={i > 0} />
        {i === 0 ? <Titre lignes={["Le pôle Nord,", "la *nuit*."]} taille={T.affiche} /> : <Pastille texte={p.nom} retard={2} />}
      </Bloc>
    ))}
    <Bloc de={D.plans} duree={D.envol} nom="Le traîneau s'envole">
      <Plan rush="monde" debut={M.arrivee} images={M.fin - M.arrivee} vitesse={VITESSE} zoom={[1, 1.08]} origine="50% 40%" />
      <Titre lignes={["Le 24,", "le traîneau *s'envole*."]} y={1180} retard={Math.round((M.envol - M.arrivee) / VITESSE) - 8} />
    </Bloc>
    <Bloc de={D.plans + D.envol} duree={D.fin} nom="Fin">
      <Fin accroche={["Offre-le", "à ta moitié."]} />
    </Bloc>

    {PLANS.map((p, i) => i > 0 && <Bruit key={p.nom} nom="pop" a={debutPlan(i) + 2} volume={0.35} />)}
    <Bruit nom="win" a={D.plans + Math.round((M.envol - M.arrivee) / VITESSE)} volume={0.45} />
    <Bruit nom="jingle" a={D.plans + D.envol} volume={0.5} />
  </AbsoluteFill>
);
