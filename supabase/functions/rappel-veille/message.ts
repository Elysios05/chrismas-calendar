// Texte des notifications de rappel (signé Pingou). Fichier sans dépendance : testable avec Node.

export type Who = "alexandre" | "flavie";

const PRENOM: Record<Who, string> = { alexandre: "Alexandre", flavie: "Flavie" };
const AUTRE: Record<Who, string> = { alexandre: "Flavie", flavie: "Alexandre" };

export type Kind = "rappel" | "relance" | "matin";

/** Programme des 24 jours (copie de src/data/planning.ts : la fonction est déployée seule). */
const PROGRAMME: Record<number, [emoji: string, titre: string, type: string]> = {
  1: ["❓", "Quiz « Est-ce que tu me connais ? »", "jeu"], 2: ["🛷", "Descente en luge", "score"],
  3: ["📸", "Défi photo : la vue de ta fenêtre", "photo"], 4: ["💝", "", "prepare"],
  5: ["🎨", "Pictionary de Noël en direct", "direct"], 6: ["🍬", "Duel : attrape les friandises", "direct"],
  7: ["🧩", "Rébus en emojis", "jeu"], 8: ["💝", "", "prepare"], 9: ["✏️", "Dessin à deviner", "differe"],
  10: ["❄️", "Attrape-flocons dans la tempête", "score"], 11: ["💞", "Quiz « Sommes-nous synchro ? »", "direct"],
  12: ["💝", "", "prepare"], 13: ["⛄", "Bonhomme de neige à deux", "direct"],
  14: ["🍪", "Même recette de biscuits, d'une cuisine à l'autre", "synchro"], 15: ["💧", "Pendu du bonhomme qui fond", "jeu"],
  16: ["💝", "", "prepare"], 17: ["🔠", "Mots croisés de votre histoire", "jeu"], 18: ["☃️", "Bataille de boules de neige", "direct"],
  19: ["📸", "Défi photo : ta déco de Noël", "photo"], 20: ["💝", "", "prepare"],
  21: ["🎄", "Décorer le sapin à deux", "direct"], 22: ["🎁", "Tri des cadeaux", "score"],
  23: ["🎬", "Film de Noël lancé au même moment", "synchro"], 24: ["🌟", "", "prepare"],
};

/** Notification du matin (7 h) : la case du jour et ce qu'on y fait. */
function matinMessage(day: number, autre: string) {
  const [emoji, titre, type] = PROGRAMME[day] ?? ["🎁", "", "jeu"];
  if (type === "prepare") {
    return day === 24
      ? { title: "🐧 Case 24 : la toute dernière !", body: `🌟 ${autre} t'a préparé une dernière surprise. Et ce soir, le traîneau s'envole 🎄` }
      : { title: `🐧 Case ${day} ouverte !`, body: `💝 ${autre} t'a préparé une surprise. Va vite voir 💌` };
  }
  const conseil: Record<string, string> = {
    jeu: "Un petit jeu, quand tu veux ✨",
    score: `Fais ton meilleur score… ${autre} devra le battre 😏`,
    photo: `Ta photo, celle de ${autre}, et vous les découvrez ensemble 📷`,
    direct: `À deux en même temps : fixez-vous une heure avec ${autre} 🕐`,
    differe: `Chacun son tour, à son rythme ✏️`,
    synchro: `Chacun chez soi mais en même temps : calez-vous une heure avec ${autre} 🕐`,
  };
  return { title: `🐧 Case ${day} ouverte !`, body: `${emoji} ${titre}. ${conseil[type] ?? ""}`.trim() };
}

/** Prénoms du salon (reminder_targets) ; à défaut, ceux du premier salon. */
export type Noms = { prenom?: string | null; autre?: string | null; salonId?: string | null };

/**
 * Notification envoyée la veille au soir à l'auteur d'une case préparée encore vide :
 * « rappel » à 20 h (texte validé par Alexandre), « relance » à 22 h 30 si c'est toujours vide.
 */
export function reminderMessage(day: number, who: Who, kind: Kind = "rappel", noms: Noms = {}) {
  const final = day === 24;
  const autre = noms.autre?.trim() || AUTRE[who];
  const moi = noms.prenom?.trim() || PRENOM[who];
  // Le lien rouvre le bon salon (le site retient le dernier, mais un appareil peut en connaître plusieurs)
  const path = noms.salonId ? `./?salon=${encodeURIComponent(noms.salonId)}&case=${day}` : `./?case=${day}`;
  if (kind === "matin") return { ...matinMessage(day, autre), day, path, to: moi };
  if (kind === "relance") {
    return {
      title: "🐧 Toc toc… Pingou insiste (gentiment)",
      body: final
        ? `La toute dernière case est toujours vide, et ${autre} l'ouvre demain à 7 h ! Il te reste ce soir pour lui préparer une dernière surprise 🎄💌`
        : `La case ${day} est toujours vide, et ${autre} l'ouvre demain à 7 h ! Il te reste ce soir : deux lignes et une photo, et je file me coucher 💤💌`,
      day,
      path,
      to: moi,
    };
  }
  return {
    title: final ? "🐧 Psst… c'est la dernière !" : "🐧 Psst… petit rappel de Pingou",
    body: final
      ? `Demain c'est la case 24, la toute dernière, et elle est encore vide ! ${autre} l'ouvrira à 7 h 🎄`
      : `Psst… demain c'est la case ${day}, et elle est encore vide ! ${autre} l'ouvrira à 7 h. Un mot doux et une photo, ça suffit 💌`,
    day,
    path,
    to: moi,
  };
}
