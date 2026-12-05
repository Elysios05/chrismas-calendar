# 🎄 Chrismas Calendar

**Le calendrier de l'Avent des couples à distance, qui se joue comme un jeu mobile.**

Gratuit · sans pub · rien à installer · open source

<p align="center">
  <a href="https://github.com/Elysios05/chrismas-calendar/stargazers"><img src="https://img.shields.io/github/stars/Elysios05/chrismas-calendar?style=social" alt="Étoiles GitHub"></a>
  &nbsp;
  <a href="https://elysios05.github.io/chrismas-calendar/demo/"><img src="https://img.shields.io/badge/démo-essayer-2f6fb3" alt="Essayer la démo"></a>
  &nbsp;
  <a href="https://ko-fi.com/christmasadventcalendar"><img src="https://img.shields.io/badge/Ko--fi-soutenir-ff5e5b" alt="Soutenir sur Ko-fi"></a>
</p>

> **In English.** Chrismas Calendar is a free, browser-based advent calendar for long-distance couples, played like a mobile game. A road runs through a continuous isometric world (mountains, Saint Nicholas village, frozen lake, Christmas market, ice cave, North Pole). 24 doors hide mini-games (some live, two players at once), and 6 doors are prepared by each partner for the other (a love note and photos). A penguin mascot, Pingou, guides you. Anyone can create their own calendar and send one link to their partner. Built with React 19, TypeScript, PixiJS 8, GSAP, Tone.js and Supabase, by one human directing a team of Claude AI agents (world, UI, games, backend, audio, QA). [Try the demo](https://elysios05.github.io/chrismas-calendar/demo/).

<p align="center">
  <img src="docs/marketing/captures/demo.gif" alt="Démo : le monde vivant du calendrier, du village de Saint-Nicolas au pôle Nord" width="280">
  &nbsp;
  <img src="docs/marketing/captures/carte-jour-montagnes.jpg" alt="Le monde des montagnes, de jour" width="200">
  &nbsp;
  <img src="docs/marketing/captures/carte-nuit-pole-nord.jpg" alt="Le pôle Nord, de nuit" width="200">
</p>

<p align="center">
  <a href="https://elysios05.github.io/chrismas-calendar/demo/"><b>▶ Essayer la démo (sans compte)</b></a>
  &nbsp;·&nbsp;
  <a href="https://elysios05.github.io/chrismas-calendar/"><b>💌 Créer notre calendrier</b></a>
</p>

## Le principe

Vous êtes loin l'un de l'autre en décembre ? Ouvrez chaque jour une case ensemble, chacun de votre côté.

Une route enneigée traverse un **monde isométrique** : montagnes, village de Saint-Nicolas, lac gelé, marché de Noël, grotte de glace, pôle Nord. Chaque jour, une nouvelle case s'ouvre. Pingou, un petit pingouin, vous guide, commente et vous félicite.

**Créer votre calendrier prend quelques minutes.** Vous choisissez vos prénoms et les couleurs de vos personnages, vous recevez un lien, vous l'envoyez à votre moitié. Elle n'a rien à installer : elle ouvre le lien, choisit un mot de passe, et c'est parti. C'est gratuit et sans publicité.

| Le monde de jour | Le pôle Nord de nuit | Un jeu en direct à deux |
|---|---|---|
| ![Montagnes](docs/marketing/captures/carte-jour-montagnes.jpg) | ![Pôle Nord](docs/marketing/captures/carte-nuit-pole-nord.jpg) | ![Jeu](docs/marketing/captures/case-bonhomme-nuit.jpg) |

![Sur ordinateur : la forêt et le lac gelé](docs/marketing/captures/ordinateur-lac-gele.jpg)

*Captures : salon fictif « Sam & Camille ».*

## Fonctionnalités

- **24 cases** sur 6 mondes, qui s'ouvrent le jour J (rattrapage possible des jours passés). Pingou annonce le programme du jour à l'arrivée.
- **Un monde vivant** : village pavé, Saint-Nicolas et son âne, chorale, patineurs, animaux… qui réagissent quand on les touche.
- **18 mini-jeux** : quiz « Est-ce que tu me connais ? » et « Sommes-nous synchro ? », descente en luge, pictionary et dessin à deviner, duel de friandises, rébus en emojis, attrape-flocons dans la tempête, bonhomme de neige à deux, même recette de biscuits d'une cuisine à l'autre, pendu, mots croisés de votre histoire, bataille de boules de neige, sapin à décorer, tri des cadeaux, et un **film de Noël lancé au même moment** (vote, compte à rebours commun, réactions en emojis).
- **Des jeux en direct à deux**, avec une version « chacun son tour » si l'autre n'est pas connecté.
- **Un gage pour le perdant** : dans les jeux à score, les scores se figent à minuit et le perdant écrit un petit mot à l'autre (le jour 22 : un bon pour un massage).
- **6 cases préparées par vous deux** (4, 8, 12, 16, 20, 24) : chacun écrit une lettre et ajoute des photos pour l'autre.
  - **Lettre contre lettre** : on lit la lettre de l'autre seulement après avoir écrit la sienne.
  - **Lettre en retard** : si l'autre a ouvert la case avant qu'on ait écrit, on peut encore l'écrire dans la journée (le crayon ✏️ reste là).
  - Une lettre déjà lue est figée : plus de retouche après coup.
  - Un rappel arrive la veille au soir si sa lettre n'est pas encore écrite.
- **Défis photo croisés** : la vue de ta fenêtre, ta déco de Noël. Une photo façon polaroïd avec une légende, et une petite question à deviner sur la photo de l'autre.
- **Un salon à vous** : prénoms, couleurs des personnages, contenu personnel des jeux (questions du quiz, énigmes…).
- **Nuit selon l'heure réelle**, météo scénarisée (tempête le 10…), aurores boréales au pôle Nord.
- **Musique composée dans le navigateur** (Tone.js), coupable.
- **Notifications** : la case du jour à 7 h, et un rappel la veille au soir pour ne pas oublier de préparer sa case.
- **Téléphone et ordinateur**, rien à installer.
- Petite **course amicale** : chacun avance de son côté, un indicateur montre qui mène.
- **Un livret souvenir** à partir du 24 : vos 12 lettres et leurs photos réunies, une lettre par page, à enregistrer en PDF.

## Vie privée et sécurité

- **Chaque calendrier est fermé** : seuls ses deux membres peuvent le lire. Les règles d'accès sont appliquées par la base elle-même (Row Level Security de Supabase), pas seulement par le site.
- **Rien de personnel dans ce dépôt** : les prénoms, lettres, photos et réponses vivent dans la base, jamais dans le code.
- **Données effacées au plus tard le 31 janvier**, automatiquement. La personne qui a créé le calendrier peut aussi le supprimer à tout moment.
- **Inscription limitée** (50 calendriers par saison), limites d'essais par appareil, quotas de photos : le service reste gratuit et tient dans l'offre gratuite de Supabase.
- Un [audit de sécurité](docs/securite/) a été mené avant l'ouverture ; ses correctifs sont appliqués.

## Comment c'est fait

Le projet est un **terrain d'expérience pour le développement avec des agents IA** : une seule personne pilote, et une équipe d'agents [Claude](https://claude.com/claude-code) réalise.

| Équipe (agent) | Dossier | Rôle |
|---|---|---|
| Chef de projet | `src/core/`, `docs/` | contrats partagés, assemblage, relecture et fusion des PR |
| Monde & design | `src/world/` | monde isométrique, décors, personnages, météo |
| Interface | `src/ui/` | cases, éditeur, connexion, création de salon, Pingou |
| Jeux | `src/games/` | les mini-jeux et leur contenu |
| Backend | `src/backend/`, `supabase/` | comptes, règles d'accès, photos, temps réel |
| Audio | `src/audio/` | musique et effets générés dans le navigateur |
| Qualité | `tests/`, `docs/qa/` | tests de bout en bout, captures, performances |

Le fonctionnement : chaque équipe ne touche qu'à son dossier, travaille sur sa branche, ouvre une PR, et parle au chef de projet par issues GitHub. Les règles sont dans [`CLAUDE.md`](CLAUDE.md), les briefs dans [`docs/agents/`](docs/agents/).

| Rôle | Outil |
|---|---|
| Monde isométrique, météo, jeux d'adresse | [PixiJS](https://pixijs.com) 8 |
| Interface (cases, éditeur, connexion) | React 19 + TypeScript (strict) |
| Animations | GSAP |
| Musique générée dans le navigateur | Tone.js |
| Comptes, photos, temps réel | Supabase (avec un **mode démo sans backend**) |
| Build et hébergement | Vite, GitHub Pages via GitHub Actions |

## Lancer en local

```bash
npm install
npm run dev
```

Pour tester un jour précis : `http://localhost:5173/?jour=12`. Pour simuler la nuit : ajouter `&heure=21:00`.

Autres commandes utiles :

```bash
npm run build      # construit le site dans dist/ (et la démo dans dist/demo/)
npm run capture -- --jour=12 --heure=21:00 --case=12 --prenoms=Sam,Camille   # capture d'écran (voir docs/qa/capture.md)
npm run qa:e2e     # tests de bout en bout (Playwright)
npm run qa:perf    # mesure de fluidité sur téléphone simulé
bash supabase/tests/run_sql_tests.sh   # tests des règles d'accès et des fonctions SQL
```

## Structure

```
src/
  core/       # contrats partagés (BackendApi, SoundApi, GameModule…)
  world/      # moteur du monde isométrique
    iso.ts      projection 2:1 et primitives (pavés, toits, pyramides, sapins)
    props.ts    décors vectoriels (maisons, chalets, stands, grande roue, cristaux…)
    zones.ts    les 6 mondes : couleurs jour/nuit, décors, météo
    layout.ts   génération de la route, des îlots et du placement des décors
    actors.ts   personnages et mascotte
    Scene.ts    scène Pixi : caméra liée au défilement, neige, cases
  ui/         # interface React (mascotte, cartes, salons…)
  games/      # un dossier par mini-jeu
  data/       # planning des 24 jours et contenu par défaut des jeux
  backend/    # mode démo et Supabase
  audio/      # musique et effets (Tone.js)
supabase/
  migrations/ # schéma, règles d'accès (RLS), rappels, salons, sécurité… (0001 à 0010)
  functions/  # fonctions Edge : salons (comptes, invitations) et rappel-veille (notifications)
  tests/      # tests SQL
docs/
  supabase.md # installer son propre Supabase pas à pas
  salons.md   # fonctionnement des calendriers (salons) et des invitations
  marketing/  # vidéos TikTok (montées avec Remotion), scripts, captures
  agents/     # briefs et journaux de chaque équipe
```

## Déploiement

Chaque push sur `main` construit le site et la démo, puis les publie sur GitHub Pages (`.github/workflows/deploy.yml`).
Dans le dépôt : **Settings → Pages → Source : GitHub Actions**.

Pour brancher votre propre backend, suivez [`docs/supabase.md`](docs/supabase.md) : migrations SQL, fonctions Edge,
clés de notification et tâches planifiées. Sans backend, le site fonctionne en **mode démo** (tout reste dans le navigateur).

---

## Soutenir le projet

Le calendrier est gratuit, sans publicité, et le restera. Si vous l'aimez :

- ⭐ **Mettez une étoile au dépôt** : c'est ce qui aide le plus le projet à être découvert et à revenir l'an prochain.
- ☕ [Offrez un chocolat chaud sur Ko-fi](https://ko-fi.com/christmasadventcalendar) pour payer l'hébergement.
- 💌 Partagez-le avec un couple à distance.

---

Fait avec ❄️ pour les couples séparés par quelques centaines de kilomètres.
