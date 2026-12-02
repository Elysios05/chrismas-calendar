# Chef de projet — passage de relais

> **Session neuve ? Lis ce fichier en entier, puis `CLAUDE.md`, `docs/cahier-des-charges.md` et les issues ouvertes.**
> Tout ce qu'il faut pour reprendre est ici. Mets-le à jour à chaque décision.

**Rôle** : découper le travail, garder la cohérence entre équipes, relire et fusionner les PR, arbitrer, être le seul
canal entre Alexandre et les équipes en arrière-plan. **Dossiers** : `src/core/` (contrats), `src/App.tsx`
(assemblage), `CLAUDE.md`, `docs/`. Échéance : **tout en ligne le 30 novembre au soir**.

## Organisation
- **En direct avec Alexandre** (ses propres sessions Claude Code, sur son ordinateur) : **Monde**, **Interface**, **Jeux**.
  Ils parlent au chef **uniquement par issues GitHub** (préfixe `**Équipe X**`).
- **En arrière-plan, lancées par le chef** : **Backend**, **Audio**, **Qualité**. Chacune a sa copie de travail :
  `/home/claude/wt-backend`, `/home/claude/wt-audio`, `/home/claude/wt-qualite` (worktrees du dépôt principal
  `/home/claude/chrismas-calendar`, `npm install` séparé dans chacune). Le lancement d'agents avec isolation
  automatique est refusé : passer par ces worktrees.
- **Lancer une équipe** : outil Agent avec `subagent_type` = `backend` / `audio` / `qualite` (définis dans `.claude/agents/`),
  une **nouvelle** instance par lot (contexte propre), consigne courte : worktree, branche depuis `origin/main`,
  commit en français avec les deux lignes de fin, push, PR via l'API REST, rapport en quelques lignes.
- Leurs questions pour Alexandre arrivent dans leurs rapports : les lui poser avec **AskUserQuestion**, préfixées `[@equipe]`.
- **Limite d'utilisation de 5 h** partagée : les agents s'arrêtent avec « You've hit your 5-hour limit · resets HH:MM ».
  Leur travail est conservé ; les relancer après l'heure indiquée.

## Système de travail (décidé le 19 nov)
- Chef **léger** : fusionne, arbitre, lance les équipes en arrière-plan. Repartir d'une session chef neuve (lire ce fichier + `docs/agents/historique-chef.md`) plutôt que de traîner un long historique.
- Questions des équipes à Alexandre : ticket unique **#59 « Questions pour Alexandre »** ; le chef ne relaie dans sa conversation que l'important.
- Chaque session termine chaque tâche par « ✅ Journal à jour — tu peux taper `/clear` maintenant. » (règle dans `CLAUDE.md`).
- **Modèle par tâche** pour les équipes en arrière-plan (paramètre `model` de l'outil Agent) : `opus` pour le visuel, les jeux, l'architecture et les correctifs délicats ; `sonnet` pour les tests, la documentation, les petits correctifs bien cernés, les scripts ; `haiku` pour les vérifications triviales.

## Procédures
- **GitHub** : `gh` marche en **REST** (`gh api repos/Elysios05/chrismas-calendar/...`) ; GraphQL et `gh pr/issue` sont bloqués.
  Clone superficiel : `git fetch --depth=80 origin +<branche>:refs/remotes/origin/<branche>` avant de fusionner
  (le **`+` est obligatoire** : sans lui, une branche rebasée et poussée en force n'est pas mise à jour, sans erreur visible ;
  vérifier que `git rev-parse origin/<branche>` = `head.sha` de la PR — incident du 19 nov sur #69).
- **Fusionner une PR** : `git pull --depth=50 origin main`, `git merge --no-ff origin/<branche>`, `npx tsc -b`, `npm run build`,
  test rapide si ça touche l'assemblage, `git -c push.negotiate=true push origin main`. GitHub marque la PR fusionnée
  toute seule ; si sa base n'est pas `main` (PR empilée), commenter puis fermer.
  Conflits fréquents : `src/index.css` (garder les deux côtés), journaux `docs/agents/*.md` (garder la version de l'équipe).
- **Surveillance** : `send_later` toutes les **15 min** (choix d'Alexandre) ; date de la dernière vérification dans
  `/home/claude/.last-gh-check` ; lister `issues?state=all&since=…` et `issues/comments?since=…` en ignorant les
  commentaires qui commencent par `**Chef de projet**`. Rien de nouveau → ne rien dire à Alexandre.
- **Commits** : signés `Claude <noreply@anthropic.com>`, message en français, deux lignes de fin
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` et `Claude-Session: <lien de ta session>`.
- **Test d'assemblage** : `npx vite preview --port 4173` puis Playwright Python avec `/usr/bin/google-chrome`
  (`--use-gl=swiftshader --enable-unsafe-swiftshader`) : `?jour=N&demo-reset&heure=HH:MM`, bouton « Alexandre »,
  mot de passe quelconque, Entrée, puis `dispatchEvent(new CustomEvent('node-tap', {detail: N}))`.

## Ce que fait `App.tsx` (assemblé par le chef)
`createBackend()` → `LoginScreen` → `Calendar` : scène PixiJS (`Scene`), progression des deux joueurs, états des cases,
toucher une case → (si pas encore ouverte) `walkTo` → `playOpen` → son `open` → `DayWindow` avec le jeu chargé
par `chargerJeu(jour)` ; au retour, Pingou commente la course. Lumière continue `lightAt(heure)` → `scene.setLight`
(`?heure=` pour simuler), `data-nuit` sur `<html>`, bouton ☀️/🌙 qui force. Son : `sound` (`src/audio`), zone, météo,
vent. HUD : badge joueur, ✏️ prochaine case préparée (`PreparedEditor`), 📍 aujourd'hui, 📜 souvenirs (à partir du 24),
⚙️ `Settings`, `RaceIndicator`, bandeau `RappelVeille`, `FinalScreen` après la case 24, `?case=N` depuis une notification.

## Décisions d'Alexandre (à respecter)
- Terrain **continu** en facettes (pas d'îlots), 6 mondes, route qui descend ; style isométrique vectoriel plat.
- Mascotte **Pingou** (pingouin). Chacun **sa position** sur la route (petite course). Navigation au doigt / souris / flèches,
  **mur de brouillard** au-delà de la dernière case ouverte.
- Ouverture des cases à **7 h** (Paris), rattrapage possible. Cases préparées 4, 8, 12, 16, 20, 24 : **les deux** préparent
  (mot doux + photos), **figée** dès que l'autre l'a ouverte.
- **Vraies adresses e-mail** (en variables d'environnement, jamais dans le dépôt). Mot de passe oublié via **Brevo**,
  expéditeur : son Hotmail ; e-mail de Pingou validé tel quel.
- Rappel par **notification push à 20 h** + **relance 22 h 30** ; textes validés tels quels ; icône d'application **Pingou** (#18).
- Photos compressées à **2000 px**. Démo publique dans **/demo/**, version privée à la racine. Un seul workflow (`deploy.yml`).
- Musique : **airs de Noël du domaine public** par monde ; volume musique **50 %**, effets **60 %** ; bruitages d'ambiance ;
  pas de chanson protégée.
- Fin du monde : **scène finale** (traîneau qui décolle le 24). Nom du monde : **pastille crème permanente**.
- **Une seule équipe Jeux** (pas de deuxième). Souvenirs : **page HTML imprimable en PDF**.
- Allumage progressif des fenêtres : **pas pour le 30**.
- **Salons (25 nov, 0 h 20)** : calendrier clé en main pour n'importe quel couple, création **ouverte à tous**, paramétrage complet (prénoms, couleurs, contenu perso des jeux), lien d'invitation (l'invité·e choisit juste son mot de passe), Flavie ne fait rien (Alexandre teste seul avec deux appareils). **Avant le 30.** Spécification : `docs/salons.md`, suivi : #84.
- **Outil de capture commun** (19 nov, 20 h 53) : la Qualité ajoute `npm run capture` (sur `tests/qa/commun.mjs`, connexion démo, mobile + ordinateur) ; ensuite règle dans `CLAUDE.md` « n'écris pas ton propre script de capture ». Pas de mise en commun du reste du code (doublons négligeables). Scripts Python du Backend laissés tels quels.
- Économie : sessions qui se vident (`/clear` après chaque tâche, voir `CLAUDE.md`), surveillance toutes les 15 min.

## Reprendre le projet depuis une session neuve (n'importe quel compte Claude)
Tout ce qu'il faut est dans le dépôt : rien n'est à aller chercher dans une conversation ou un projet claude.ai.
1. Cloner `Elysios05/chrismas-calendar` (accès en **écriture** nécessaire : le compte Claude doit avoir l'app GitHub
   autorisée sur ce dépôt privé). `npm install`.
2. Lire, dans l'ordre : ce fichier, `CLAUDE.md`, `docs/cahier-des-charges.md`, `docs/agents/historique-chef.md`
   (résumé des échanges avec Alexandre du 17 au 19 nov), puis les issues ouvertes (REST).
3. Les 6 équipes sont définies dans `.claude/agents/*.md` (types d'agents `monde`, `interface`, `jeux`, `backend`,
   `audio`, `qualite`). Le chef lance celles en arrière-plan avec l'outil Agent ; Alexandre peut aussi ouvrir une
   session directe par équipe (« Tu es l'équipe X, lis `docs/agents/x.md` »).
4. Recréer les worktrees au besoin : `git worktree add ../wt-<équipe> -b <équipe>/<tâche> origin/main` puis `npm install`.
5. Ligne `Claude-Session:` des commits : mettre celle de **ta** session.
6. Surveillance des tickets : seulement si Alexandre la demande (rythme à lui demander, 15 min par défaut).
Ce qui ne suit pas d'un compte à l'autre : les conversations, les agents en cours, les rappels programmés, la mémoire.

## Où on en est (30 nov, 19 h) — veille de l'ouverture
- `main` : tout est fusionné (dernières PR #158 marketing, #161 fluidité). Site en ligne (GitHub Pages, dernier
  déploiement réussi). **Les 18 jours de jeux sont branchés** (1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15, 17, 18, 19,
  21, 22, 23) ; salons ouverts au public ; sécurité (audit du 27), page Confidentialité, suppression, ménage du 31 janvier.
- **Vérifié le 30 nov** : build OK ; jour 1 à 7 h 05 : la case 1 (quiz) s'ouvre sans erreur ; e2e calendrier + jeux
  sur téléphone : 29/31 OK. Le jour 3 échouait à cause d'une image de test corrompue (corrigé, repasse). Le **jour 21**
  (sapin) a un vrai bug d'affichage sur téléphone → **#162** (Jeux, avant le 21 déc).
  Supabase : les migrations **0005 à 0007 sont appliquées** (sondage des fonctions SQL avec la clé publique).
- **À faire par Alexandre (comptes Supabase / GitHub, invisibles d'ici)** :
  1. Supabase → Edge Functions : vérifier que `salons` a été redéployée **après le 28 nov** (actions `supprimer`,
     `fin-saison`) ; sinon `supabase functions deploy salons --no-verify-jwt`.
  2. Secrets des Edge Functions : `CRON_SECRET` présent ; coffre : `project_url`, `rappel_cron_secret`.
  3. Réglages du dépôt → Variables : `VITE_CONTACT` (et `VITE_LIEN_DON` si voulu), puis relancer le déploiement.
  4. Avant le 31 janvier seulement : si votre salon n'est pas le salon d'origine (`legacy_salon_id`),
     `update public.salons set garder = true where id = '<id>'`.
- **Après le 1er déc** : #160 (Audio : ne rien construire quand le son est coupé, craquements), #128 (serveur e2e),
  #162 (sapin), nettoyage du test `saitSupprimer`. Ne pas lancer de captures pendant une suite e2e (le serveur
  de test tombe : « connexion refusée » en cascade).
- **Marketing** : photo de profil TikTok faite (Pingou, 2 variantes, hors dépôt) ; vidéos 6 « case 1 », 7 « 3 jeux à
  distance », 8 « pôle Nord la nuit » en cours (branche `marketing/videos-6-8`). Lien en bio :
  https://elysios05.github.io/chrismas-calendar/ (page de création).

## Échéancier
| Date | Jalon |
|---|---|
| ~~22 nov~~ (en retard) | Jeux à score (10, 22) + 2 jeux en direct ; en-tête refait ; mouvement dans le décor |
| 25 nov (en retard) | Tous les jeux jouables en démo |
| 27 nov | Supabase créé et branché par Alexandre (guide), tests à deux sur vrais téléphones |
| 29 nov | Contenu réel (questions, souvenirs) remplacé par Alexandre, corrections |
| 30 nov | Mise en ligne finale |

## Journal
- 2 déc, 1 h : luge durcie ×2 (inertie, boules de neige, cadeaux piégés, série remise à zéro) ; **gage** des jeux à score (2, 10, 22) : fin à minuit (Paris), scores figés ensuite, le perdant écrit un petit mot (le 22 : bon pour un massage) — `src/games/shared/gage.tsx`. Message perso par notification (`rappel-veille`, `perso`) ; notification de 7 h testée OK (2 appareils).
- 30 nov, minuit : Pingou annonce le programme du jour (en ligne) ; notification de 7 h (migration 0008 + `rappel-veille` kind « matin ») fusionnée — **à appliquer par Alexandre** (SQL Editor + redéploiement de `rappel-veille`, 2 fichiers) : la migration ne s'applique pas toute seule ; lien Ko-fi par défaut dans `deploy.yml` (en ligne).
- 30 nov, 23 h 40 : invitation déjà utilisée → « Aller à la connexion » rouvre `?salon=` (test salons : 44). Fonction `salons` redéployée par Alexandre. **Alexandre confirme : tout fonctionne** (Flavie connectée, écran d'accueil OK).
- 30 nov, 23 h : bug « l'appli de l'écran d'accueil s'ouvre sur la création » (Flavie, iPhone) corrigé et déployé : `?salon=` gardé dans l'adresse, plus de `start_url` dans le manifeste, champ « coller ton lien » dans « J'ai déjà un calendrier ». Test salons : 43 vérifications.
- 30 nov : reprise ; vérifications d'ouverture (build, jour 1, e2e, migrations) ; PR #158 fusionnée ; test du jour 3 corrigé ; #162 ouvert ; PP TikTok ; vidéos 6–8 lancées.
- 26 nov (19 h 45) : **Supabase branché** (projet `idjyuhrrlopjdttbjjej`, eu-west-1) : migrations 0001–0004 appliquées (intégration GitHub), fonctions `salons` et `rappel-veille` déployées (sans vérif JWT), tâches pg_cron des rappels créées, secrets des fonctions et secrets GitHub posés par Alexandre, réglages Auth/Realtime faits. Testé depuis la base (pg_net) : `salons` et `rappel-veille` répondent. Dépôt passé en public, GitHub Pages réactivé, historique réécrit sans liens de session. Reste : Brevo (mot de passe oublié), checklist §11 avec deux appareils, import du contenu d'Alexandre & Flavie dans leur salon.
- 25 nov (12 h 45) : PR #85 (contrat des salons + démo) fusionnée, annoncée sur #84 ; #59 → option A (mot de passe obligatoire à la 1re connexion). Backend (lot 2 Supabase, `opus`) et Qualité (sélecteurs `.entete`, `sonnet`) relancés après la limite des 5 h. Reste dans les briefs : `DayWindow` doit remplir `ctx.content` et `ctx.prenoms` (Interface).
- 25 nov (0 h 30) : décision « salons » (`docs/salons.md`, #84) ; Backend lancé sur le contrat `SalonApi` + DemoBackend.
- 24 nov (soir) : Alexandre refuse toutes les coupes ; Audio, Backend, Qualité lancés ; PR #74 fusionnée.
- 17 nov : terrain continu retenu ; organisation en 6 équipes ; backend démo + Supabase ; audio ; assemblage d'`App.tsx`.
- 18 nov : rappels push, relance, éditeur, réglages, course, souvenirs, hors ligne, temps réel ; incident `git stash` (règle ajoutée).
- 24 nov : point de reprise écrit (section « Reprendre le projet ») ; travail Audio #68 sauvegardé sur sa branche ; estimation du reste.
- 20 nov : #72 (cadeaux lisibles), #73 (icône) fusionnées ; limite hebdomadaire atteinte, Audio interrompu.
- 20 nov (nuit) : PR #69 (e2e), #70 (`npm run capture`, règle ajoutée dans `CLAUDE.md`), #71 (aurores, traîneau, cadeaux) fusionnées ; Audio lancé sur #68 (`audio/tone-exceptions`).
- 19 nov (soir) : Qualité relancée (`qualite/e2e-integre`) ; PR #63, #64, #65 fusionnées ; hauteur de page : on garde le `resize` (#9) ; outil de capture commun décidé.
- 19 nov : ouverture animée + crépuscule branchés, navigation au doigt fusionnée, passage de relais écrit.
