/**
 * Gage des jeux « score à battre » (décisions d'Alexandre, 2 déc) :
 *  - on garde toujours le meilleur score de chacun, et la compétition se termine à **minuit** (heure de Paris)
 *    le soir du jour de la case ; après, on peut rejouer pour le plaisir, mais les scores sont figés ;
 *  - à minuit, celui qui est derrière doit un gage à l'autre : un petit message mignon,
 *    et **le 22 un « bon pour un massage »** ;
 *  - le gage est rangé dans l'état de jeu du jour (`gage:<qui l'a donné>`) et s'affiche chez l'autre.
 * Égalité ou un seul joueur : pas de gage.
 */

import { useEffect, useState } from "react";
import type { GameContext } from "../../core/contracts";

type MotGage = { texte: string; le: string; bon?: "massage" };
const cle = (qui: string) => `gage:${qui}`;
const MAX = 280;

/** Minuit (heure de Paris) le soir du jour `jour` de décembre. */
export function finCompetition(jour: number, annee = new Date().getFullYear()): number {
  // décembre = heure d'hiver à Paris (UTC+1) : minuit à Paris = 23 h UTC la veille
  return Date.UTC(annee, 11, jour, 23, 0, 0);
}

/** Vrai quand la compétition du jour est finie : minuit passé, ou (démo / rattrapage) le calendrier est plus loin. */
export async function competitionTerminee(ctx: GameContext): Promise<boolean> {
  if (Date.now() >= finCompetition(ctx.day)) return true;
  try { return (await ctx.backend.today()) > ctx.day; } catch { return false; }
}

export function useCompetitionTerminee(ctx: GameContext): boolean | null {
  const [fini, setFini] = useState<boolean | null>(null);
  useEffect(() => {
    let vivant = true;
    competitionTerminee(ctx).then((f) => { if (vivant) setFini(f); });
    return () => { vivant = false; };
  }, [ctx]);
  return fini;
}

export function Gage({ ctx, monMeilleur, sonMeilleur, prenomAutre, termine }: {
  ctx: GameContext; monMeilleur: number | null; sonMeilleur: number | null; prenomAutre: string;
  /** compétition finie (minuit passé) */
  termine: boolean | null;
}) {
  const massage = ctx.day === 22;
  const [recu, setRecu] = useState<MotGage | null>(null);
  const [envoye, setEnvoye] = useState<MotGage | null>(null);
  const [texte, setTexte] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    let vivant = true;
    const lire = async (qui: string) => {
      try { return await ctx.backend.getGameState<MotGage>(ctx.day, cle(qui)); } catch { return null; }
    };
    Promise.all([lire(ctx.partner), lire(ctx.me)]).then(([sien, mien]) => {
      if (!vivant) return;
      if (sien?.texte || sien?.bon) setRecu(sien);
      if (mien?.texte || mien?.bon) setEnvoye(mien);
    });
    return () => { vivant = false; };
  }, [ctx]);

  if (termine === null) return null;
  const deuxScores = monMeilleur !== null && sonMeilleur !== null;
  const perdant = deuxScores && monMeilleur! < sonMeilleur!;
  const gagnant = deuxScores && monMeilleur! > sonMeilleur!;

  const envoyer = async () => {
    const t = texte.trim().slice(0, MAX);
    if ((!t && !massage) || envoi) return;
    setEnvoi(true); setErreur(null);
    try {
      const mot: MotGage = { texte: t, le: new Date().toISOString(), ...(massage ? { bon: "massage" as const } : {}) };
      await ctx.backend.setGameState<MotGage>(ctx.day, cle(ctx.me), mot);
      setEnvoye(mot);
      ctx.sound.play("pop");
      ctx.say([massage ? `Ton bon pour un massage est parti chez ${prenomAutre} 💆` : `C'est envoyé 💌 ${prenomAutre} le verra en ouvrant le jeu.`,
        "Ne t'en fais pas : tu en recevras toi aussi d'ici quelques jours 😉"]);
    } catch {
      setErreur("L'envoi n'est pas passé. Vérifie ta connexion et réessaie.");
    } finally {
      setEnvoi(false);
    }
  };

  const enjeu = massage
    ? "À minuit, celui qui est derrière offre un bon pour un massage à l'autre 💆"
    : "À minuit, celui qui est derrière écrit un petit message mignon à l'autre 😇";

  return (
    <div className="jeu-gage">
      {/* gage reçu */}
      {recu && (
        <div className="jeu-gage-recu">
          <b>{recu.bon === "massage" ? `💆 Bon pour un massage, offert par ${prenomAutre} !` : `💌 Le gage de ${prenomAutre}`}</b>
          {recu.texte && <q>{recu.texte}</q>}
        </div>
      )}

      {/* avant minuit : l'enjeu */}
      {!termine && !recu && <div className="jeu-gage-enjeu">🏆 {enjeu}</div>}

      {/* après minuit : le perdant donne son gage */}
      {termine && perdant && !envoye && (
        <div className="jeu-gage-ecrire">
          <b>{massage ? `💆 Gage : ${prenomAutre} a gagné le tri des cadeaux…` : `😇 Gage : ${prenomAutre} a gagné…`}</b>
          <span>
            {massage ? `Tu lui dois un bon pour un massage ! Ajoute un petit mot si tu veux.`
              : `Écris-lui un petit message mignon.`} Ne t'en fais pas, tu en recevras toi aussi d'ici quelques jours 😉
          </span>
          <textarea value={texte} maxLength={MAX} rows={3} placeholder={massage ? "Un petit mot (facultatif)…" : "Ton petit mot…"}
            aria-label={`Petit message pour ${prenomAutre}`}
            onChange={(e) => { setTexte(e.target.value); setErreur(null); }} />
          {erreur && <span className="jeu-gage-erreur" role="alert">{erreur}</span>}
          <button className="jeu-btn" disabled={(!massage && !texte.trim()) || envoi} onClick={envoyer}>
            {envoi ? "Envoi…" : massage ? "Offrir mon bon pour un massage 💆" : "Envoyer mon gage 💌"}
          </button>
        </div>
      )}
      {termine && gagnant && !recu && (
        <div className="jeu-gage-enjeu">🏆 Tu as gagné ! {massage ? `${prenomAutre} te doit un bon pour un massage 💆` : `${prenomAutre} te doit un petit mot mignon 💌`}</div>
      )}
      {envoye && (
        <div className="jeu-gage-envoye">
          {envoye.bon === "massage" ? `💆 Ton bon pour un massage est parti chez ${prenomAutre}.` : `💌 Ton petit mot est parti chez ${prenomAutre}.`}
        </div>
      )}
    </div>
  );
}
