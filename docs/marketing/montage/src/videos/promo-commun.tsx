// Briques propres aux vidéos promo 10 et 11 (2 déc) : la notification de 7 h et l'encart de la bulle de Pingou.
// Gardées ici (et non dans ../commun.tsx) pour ne pas toucher aux briques des vidéos 1 à 8.
import { Video } from "@remotion/media";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { CREME, ENCRE, HAUT_SUR, T } from "../commun";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * La notification du matin, telle que le téléphone l'affiche (textes réels de supabase/functions/rappel-veille/
 * message.ts pour la case 22, salon « Sam & Camille ») : elle descend du haut et rebondit.
 * Pas de faux système d'exploitation : un cartouche neutre crème, l'icône de l'appli (Pingou) et « 07:00 ».
 */
export const Notification = ({ retard = 0, titre, corps }: { retard?: number; titre: string; corps: string }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - retard, fps, config: { damping: 13, stiffness: 170, mass: 0.8 } });
  return (
    <div style={{ position: "absolute", left: 48, right: 48, top: HAUT_SUR + 10, translate: `0px ${(1 - s) * -360}px`, opacity: Math.min(1, s * 2),
      background: CREME, borderRadius: 44, border: `6px solid ${ENCRE}`, padding: "26px 32px 30px", display: "flex", gap: 26, alignItems: "flex-start" }}>
      <div style={{ width: 112, height: 112, borderRadius: 28, overflow: "hidden", flex: "none" }}>
        <Img src={staticFile("pingou.svg")} style={{ width: "100%", height: "100%" }} />
      </div>
      <div style={{ fontFamily: "Fredoka", color: ENCRE, minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 600, fontSize: T.mini, opacity: 0.65 }}>
          <span>Calendrier de l'Avent</span><span>07:00</span>
        </div>
        <div style={{ fontWeight: 700, fontSize: T.note + 4, marginTop: 4 }}>{titre}</div>
        <div style={{ fontWeight: 600, fontSize: T.mini + 2, marginTop: 4, lineHeight: 1.2 }}>{corps}</div>
      </div>
    </div>
  );
};

/**
 * Encart : une bande du rush (de `srcY` à `srcY + h`, en px de l'image 1080×1920) recopiée plus haut à l'écran,
 * à `y`. Sert à remonter la bulle de Pingou, filmée en bas de l'écran (sous la légende de TikTok), dans la zone sûre.
 */
export const Encart = ({ rush, debut, images, vitesse = 1, srcY, h, y, retard = 0 }: {
  rush: string; debut: number; images: number; vitesse?: number; srcY: number; h: number; y: number; retard?: number;
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - retard, [0, 8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, height: h, overflow: "hidden", scale: String(0.85 + 0.15 * p), opacity: p }}>
      <div style={{ position: "absolute", left: 0, top: -srcY, width: 1080, height: 1920 }}>
        <Video src={staticFile(`rushes/${rush}.mp4`)} trimBefore={debut} durationInFrames={images} playbackRate={vitesse} muted
          style={{ width: "100%", height: "100%" }} />
      </div>
    </div>
  );
};
