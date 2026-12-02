// Vidéo 9 — « projet GitHub » : faire mettre des étoiles ⭐ sur le dépôt (angle émotion + soutien, choisi par
// Alexandre le 2 déc : pas de making-of ni de chiffres de code, pas de mention d'IA).
// Actes : 1. l'accroche (« à 800 km l'un de l'autre… ») · 2. le vrai site (salon fictif Sam & Camille) : une case
// s'ouvre, une lettre, un jeu · 3. la promesse : gratuit, sans pub, pour tous les couples · 4. la demande :
// « une ⭐ sur GitHub, ça nous aide énormément » · 5. carte de fin : bouton étoile + adresse du dépôt.
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ACCENT, Bloc, BORD, Bruit, CREME, DROITE_LIBRE, ENCRE, HAUT_SUR, Pastille, Plan, T, Titre } from "../commun";
import F from "../rushes/flocons.json";
import M from "../rushes/monde.json";
import S from "../rushes/surprise.json";
import Z from "../rushes/zones.json";

export const D = { accroche: 66, calendrier: 72, tap: 48, lettre: 57, jeu: 54, promesse: 84, aide: 96, fin: 126 };
const de = (() => { let t = 0; const o: Record<string, number> = {}; for (const [k, v] of Object.entries(D)) { o[k] = t; t += v; } o.total = t; return o; })();
export const DUREE_GITHUB = de.total;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const texte = (taille: number, couleur = ENCRE, graisse = 700) => ({
  fontFamily: "Fredoka", fontWeight: graisse, fontSize: taille, lineHeight: 1, letterSpacing: "-0.02em", color: couleur, whiteSpace: "nowrap" as const,
});

/* ------------------------------------------------------------------ 6. l'appel : une étoile */
const Grille = () => {
  const W = 1080, H = 1920, cols = 4, rows = 6, m = 56, g = 22;
  const cw = (W - 2 * m - (cols - 1) * g) / cols, ch = (H - 2 * m - (rows - 1) * g) / rows;
  return (
    <AbsoluteFill>
      {Array.from({ length: 24 }, (_, i) => {
        const c = i % cols, r = Math.floor(i / cols);
        if (r >= 1 && r <= 4) return null; // jamais de filet sous le texte
        return <div key={i} style={{ position: "absolute", left: m + c * (cw + g), top: m + r * (ch + g), width: cw, height: ch,
          border: "3px solid rgba(255,253,247,0.14)", borderRadius: 26, boxSizing: "border-box" }} />;
      })}
    </AbsoluteFill>
  );
};

const FinEtoile = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const icone = spring({ frame, fps, config: { damping: 12, stiffness: 160 } });
  const bouton = spring({ frame: frame - 10, fps, config: { damping: 10, stiffness: 200, mass: 0.6 } });
  // le doigt « appuie » sur le bouton à l'image 34 : l'étoile s'allume
  const appui = interpolate(frame, [30, 34, 40], [1, 0.92, 1], clamp);
  const etoile = spring({ frame: frame - 34, fps, config: { damping: 8, stiffness: 220, mass: 0.5 } });
  const pouls = frame > 50 ? 1 + 0.03 * Math.max(0, Math.sin((frame - 50) / 6)) : 1;
  return (
    <AbsoluteFill style={{ backgroundColor: ENCRE }}>
      <Grille />
      <div style={{ position: "absolute", left: BORD, top: 330, width: 200, height: 200, borderRadius: 50, overflow: "hidden",
        scale: String(icone), border: `6px solid ${CREME}`, rotate: `${Math.sin(frame / 7) * 4}deg` }}>
        <Img src={staticFile("pingou.svg")} style={{ width: "100%", height: "100%" }} />
      </div>
      <Titre lignes={["Aide-le à revenir", "*l'an prochain* 🎄"]} y={590} retard={2} fond={false} couleur={CREME} />
      <div style={{ position: "absolute", left: BORD, top: 840, scale: String(bouton * appui * pouls), transformOrigin: "0% 50%",
        display: "flex", alignItems: "center", gap: 20, background: ACCENT, borderRadius: 999, padding: "24px 48px 30px" }}>
        <span style={{ fontSize: T.etiquette + 8, lineHeight: 1, scale: String(1 + 0.5 * Math.sin(Math.min(1, etoile) * Math.PI)),
          filter: frame < 34 ? "grayscale(1) brightness(2.2)" : "none" }}>⭐</span>
        <span style={texte(T.etiquette + 8, CREME)}>Mets une étoile</span>
      </div>
      <div style={{ position: "absolute", left: BORD, top: 1010, opacity: interpolate(frame, [16, 24], [0, 1], clamp) }}>
        <div style={texte(T.etiquette, CREME)}>sur GitHub 👇</div>
        <div style={{ marginTop: 40, background: CREME, borderRadius: 26, padding: "22px 30px 26px", width: 1080 - BORD - DROITE_LIBRE, boxSizing: "border-box" }}>
          <div style={{ ...texte(T.note, ENCRE, 600), opacity: 0.8 }}>github.com/Elysios05/</div>
          <div style={{ ...texte(T.titre - 8, ENCRE), marginTop: 8 }}>chrismas-calendar</div>
        </div>
        <div style={{ ...texte(T.mini, CREME, 600), opacity: 0.75, marginTop: 24 }}>(lien en bio)</div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ la vidéo */
export const Github = () => (
  <AbsoluteFill style={{ backgroundColor: "#fff" }}>
    {/* 1. accroche : la distance ; titre lisible dès l'image 0 */}
    <Bloc de={de.accroche} duree={D.accroche} nom="Accroche">
      <Plan rush="zones" debut={Z.crepuscule + 6} images={D.accroche} zoom={[1.08, 1.18]} impact={false} />
      <Titre lignes={["On est à *800 km*", "l'un de l'autre…"]} y={HAUT_SUR + 20} retard={-8} />
    </Bloc>
    <Bloc de={de.calendrier} duree={D.calendrier} nom="Le calendrier">
      <Plan rush="zones" debut={Z.montagnes + 4} images={D.calendrier} zoom={[1.05, 1.15]} />
      <Titre lignes={["Alors on a fait", "un *calendrier*"]} retard={-4} />
      <Titre lignes={["de l'Avent pour les", "couples à distance."]} taille={T.etiquette} y={HAUT_SUR + 230} retard={10} />
    </Bloc>

    {/* 2. le vrai site : une case, une lettre, un jeu */}
    <Bloc de={de.tap} duree={D.tap} nom="Une case s'ouvre">
      <Plan rush="surprise" debut={S.tap - 16} images={S.fenetre - S.tap + 16} vitesse={(S.fenetre - S.tap + 16) / D.tap} zoom={[1.3, 1.55]} origine="43% 47%" />
      <Pastille texte="Une case par jour" retard={1} />
    </Bloc>
    <Bloc de={de.lettre} duree={D.lettre} nom="La lettre">
      <Plan rush="surprise" debut={S.lettre} images={D.lettre} zoom={[1.25, 1.33]} origine="50% 21.9%" glisse={[0, 100, 0, 100]} />
      <Titre lignes={["Des mots doux 💌"]} y={HAUT_SUR + 40} retard={-2} />
    </Bloc>
    <Bloc de={de.jeu} duree={D.jeu} nom="Un jeu">
      <Plan rush="flocons" debut={F.jeu + 90} images={D.jeu} zoom={[1.15, 1.22]} origine="50% 100%" />
      <Pastille texte="Des jeux à deux" retard={1} />
    </Bloc>

    {/* 3. la promesse */}
    <Bloc de={de.promesse} duree={D.promesse} nom="Gratuit, sans pub">
      <Plan rush="zones" debut={Z.pole + 4} images={D.promesse} vitesse={0.8} zoom={[1.1, 1.2]} />
      <Titre lignes={["*Gratuit.*"]} taille={T.affiche} y={HAUT_SUR + 20} retard={-2} />
      <Titre lignes={["Sans pub.", "Pour tous les couples."]} y={HAUT_SUR + 190} retard={16} />
    </Bloc>

    {/* 4. la demande */}
    <Bloc de={de.aide} duree={D.aide} nom="Une étoile, ça aide">
      <Plan rush="monde" debut={M.envol - 30} images={D.aide} zoom={[1.02, 1.1]} origine="50% 40%" />
      <Titre lignes={["Si ça te plaît :", "une ⭐ sur GitHub…"]} retard={-2} />
      <Titre lignes={["…ça nous aide", "*énormément* 🥹"]} y={HAUT_SUR + 250} retard={34} />
    </Bloc>

    {/* 5. l'appel */}
    <Bloc de={de.fin} duree={D.fin} nom="Fin : une étoile"><FinEtoile /></Bloc>

    <Bruit nom="whoosh" a={de.calendrier} volume={0.35} />
    <Bruit nom="tap" a={de.tap + 4} />
    <Bruit nom="open" a={de.tap + 34} volume={0.5} />
    <Bruit nom="pop" a={de.jeu + 2} volume={0.45} />
    <Bruit nom="good" a={de.promesse + 2} volume={0.4} />
    <Bruit nom="whoosh" a={de.aide} volume={0.35} />
    <Bruit nom="tap" a={de.fin + 34} volume={0.6} />
    <Bruit nom="jingle" a={de.fin + 36} volume={0.5} />
  </AbsoluteFill>
);
