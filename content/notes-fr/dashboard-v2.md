> Construit le 2026-07-17 ; **entièrement redessiné et complété le 2026-07-19**. L'interface en un seul
> fichier, `dashboard/v2.html`, est maintenant **par défaut** sur `/` (`DASHBOARD_V2_DEFAULT=1`) ; l'interface classique
> reste accessible sur `/?classic=1`. Langage visuel : [Dashboard Design System](/notes/dashboard-design-system-factory-dark-cursor-light) — **Factory** (sombre,
> par défaut) / **Cursor** (clair).

## De quoi il s'agit

La version en langage simple du tableau de bord, prête à être montrée, et qui n'est plus une version réduite. Après un audit
montrant que la première v2 ne couvrait que 8 des ~34 vues classiques, elle a été reconstruite jusqu'à une **équivalence
complète** : **35 destinations** dans six groupes (Overview / Agents / Tasks / Intelligence / Build
/ System), reliées aux **mêmes API locales** que l'interface classique, avec le nouveau design à deux thèmes.

## Historique
- **2026-07-17** — première version : 6 sections en langage simple (Home / Tasks / Agents+Skills / Memory /
 Observability / Settings) d'après `docs/mockups/dashboard-v2.html`. En ligne sur `/v2`.
- **2026-07-19 (reconstruction)** — réécrite dans le langage visuel Claude (Factory sombre / Cursor clair,
 Geist/EB-Garamond, variables `--s0…--btntx`). Toutes les vues classiques reprises (voir plus bas),
 `DASHBOARD_V2_DEFAULT=1`, relais de santé du réseau ajouté. De ~950 à ~2260 lignes.
- **2026-07-19 (adaptation à l'écran)** — centrage adaptatif (`--content-max` fixé en JS selon la fenêtre :
 1960px centrés sur un écran 2560/2K au lieu de rester collé à gauche à 1240), débordement des graphiques corrigé
 (`maintainAspectRatio:false`), repli des grilles, défilement horizontal des tableaux dans leur carte, barre
 latérale mobile. Voir [Dashboard Design System](/notes/dashboard-design-system-factory-dark-cursor-light) §5.
- **2026-07-19 (correction en profondeur du contenu, 10 onglets)** — revue de captures n° 2 par Evo (« pas brut... structuré,
 confortable, intuitif ») : le détail d'une tâche montre son *résultat* mis en forme (markdown simple, pas de JSON) et une
 pagination ; défilement par colonne dans Fleet ; barres horaires et chronologie dans Time ; liste cliquable dans Pipelines ;
 Memory reconstruite sur `/api/memory` ; faits mis en forme dans Self-Model ; iframe de Knowledge Graph corrigée ; Prompts
 fiabilisé ; barre VRAM et collecte dans TikToks ; NL Query et Research vérifiés.
- **2026-07-20 (comparaison avec le coffre)** — chaque vue comparée à [Dashboard](/notes/dashboard) (description classique de
 29 vues). Confirmé : `/api/errors/{id}/fix` et `/api/plugins/{id}/install` n'existent pas (donc pas de boutons Fix/Install
 morts) et `/api/capabilities` est seulement par agent. 5 manques documentés comblés : Credentials
 Rescan (`POST /api/env/scan`) et badges d'état ; enregistrement dans le coffre depuis NL Query ; copie, envoi en file et badge
 + de moteur dans Converter ; détail au clic dans Projects ; recherche d'entités, notes similaires et enregistrement dans Memory.
- **2026-07-20 (revue de captures n° 3, 19 corrections)** — alignement (colonnes fixes : agent 112px / état 60px,
 pour aligner les lignes d'activité) ; **Activity Log et journal d'écriture Trust** refaits en grille dense `.logline`
 (fini le défilement sans fin) ; **un fichier du coffre montre maintenant ses différences git +/− comme sur GitHub** (le coffre est un
 dépôt git, nouvelle adresse plus bas), avec le contenu en solution de repli ; **listes des corrections** remplacées par une liste
 personnalisée `.dd` (les `<select>`/`<datalist>` natifs ne peuvent pas être stylés) ; consigne de tâche
 mise en forme par mdLite et résultats amont repliés ; **Fleet passé du kanban à une barre d'onglets et une
 seule liste alignée** ; ouverture des tâches de Pipelines corrigée (`openPipelineTask`) ; NL Query passé de 3 à 2 cadres ; contenu de repli
 dans Capabilities ; **vrais graphiques dans Observability** (coût par agent, anneau des états) ; **onglets tous/un seul dans
 Projects** (comme la v1) ; Reveal dans Credentials devient afficher/masquer ; **graphiques de Power en direct, par jour,
 semaine et mois** ; navigation à un niveau dans Files ; Scout montre toutes les données des propositions ;
 bouton **Logout** (barre du haut et réglages). `node --check` RÉUSSI (~146k caractères), 0 erreur dans la console.

## Les 35 vues (toutes sur de vraies API, aucune ne bloque)
- **Overview :** Home (santé, budget, autonomie, flotte, approbations, plafonds de tokens, résumé sur 7 jours,
 état de l'orchestrateur, finances, **WebSocket en direct**), Analytics (score de santé, retour sur investissement, graphiques par heure, coût et durée,
 latence, carte des échecs), Activity Log (onglets tous et en direct).
- **Agents :** Agents & Skills (et forge de compétences), Agent Mesh, Trust Monitor, Eval Quality, Corrections.
- **Tasks :** Tasks (et nouvelle tâche), Fleet (onglets Pending/Running/Awaiting/Completed/Failed
 et une seule liste alignée, kanban remplacé le 2026-07-20), Time, Pipelines (et création), Schedule,
 tâches échouées et points de sauvegarde (panneaux sous Tasks).
- **Intelligence :** Memory (et Vault Chat), NL Query, Research, Self-Model, Knowledge Graph, Prompts (et A/B),
 TikToks.
- **Build :** Code (et exécution isolée), Converter, Capabilities, Plugins, Benchmarks.
- **System :** Observability, Governance (nouveau : adresses de l'orchestrateur sans interface dans les deux versions),
 Projects (et création), Credentials, Power, Webhooks, Errors, API Explorer, Files, Scout, Settings.

Trois vues classiques deviennent des **sous-panneaux** au lieu d'entrées de menu (Schedule dans Tasks,
Vault Chat dans Memory, Skills dans Agents & Skills) : vérifiées toujours présentes, pas supprimées.

## Changements côté serveur
Nouvelles adresses de `dashboard/main.py` pour la v2 :
- **`GET /api/mesh/health`** — interroge depuis le serveur les 23 ports du réseau (8770–8792) avec un
 `ThreadPoolExecutor`. Les serveurs du réseau n'envoient pas d'en-têtes CORS : dans l'interface classique, l'interrogation
 depuis le navigateur était bloquée en silence. Ce relais fait **fonctionner Agent Mesh dans les deux interfaces**.
- **`GET /api/agents/usage`** — tokens et coûts par type d'agent, depuis `task_tokens` de `budget.db`
 (pour les statistiques des cartes Agents et Mesh).
- **`GET /api/git/diff?path=`** — `git diff HEAD` d'un fichier de travail, pour la vue +/− de l'onglet Code.
- **`GET /api/trust/vault-file-diff?path=`** (2026-07-20) — la même chose pour un fichier `.md` du coffre (qui a
 son propre dépôt git) ; alimente la vue +/− quand un fichier du coffre a des modifications non enregistrées,
 avec le contenu en solution de repli. `.md` seulement, chemins contrôlés, lecture seule.

Toutes les autres corrections de la v2 ne touchent que l'interface (`dashboard/v2.html`), avec des adresses existantes.

## Mise à disposition
`GET /` (par défaut) et `GET /v2` servent tous deux la v2 avec `_serve_injected()` (même contrôle `_session_user` et
même injection de `window.__ECOSYSTEM_API_KEY__` qu'avant). `DASHBOARD_V2_DEFAULT=1` dans `.env` fait que `/`
sert la v2 ; `/?classic=1` sert toujours l'`index.html` classique (inchangé).

## Vérifications
Les 35 entrées de navigation s'affichent (0 erreur, 0 manquante, 0 identifiant en double) selon des contrôles en JS ; aucune
carte ne bloque quand les API ne répondent pas ; adaptation vérifiée à 2560 / 1440 / 600px (pas de débordement
horizontal de la page, graphiques contenus). Depuis le 2026-07-19, Evo l'utilise en vrai et la relit avec des
captures : les séries de corrections (10 onglets, comparaison au coffre, 19 corrections) viennent de vraies données, donc les
noms de champs supposés au départ (`/power/*`, `/scout/proposals`, `/prompts/{agent}`, forme de `result`) sont
maintenant confirmés ou ajustés. Chaque série est revérifiée avec `node --check` et un contrôle de la console (0 erreur).

## 2026-07-20 — manques comblés et vérification complète des 40 onglets
- **5 panneaux ajoutés** (navigation de 35 à 40), sans blocage, dans le style de la v2 : **Goal Surface** (`/goal/run`),
 **Model Profiles** (`/profiles`+`/recommend`), **CLI Tools** (`/tools/wrap`, réf. #24), **Vault Ops**
 (`/vault/tasks`+`/vault/refactor`), **OCR** (travaux `/ocr/image`). Chaque domaine de la v1 a maintenant sa place dans la v2.
- **Vérification complète avec Claude dans Chrome** (vrai navigateur, session connectée ; système arrêté puis relancé avec `watchdog.py`) :
 **les 40 onglets** parcourus : affichage, données réelles, console, boutons. **40/40 fonctionnent, aucune erreur non gérée dans la console.**
 Boutons confirmés : navigation, filtres de Tasks, sous-onglets de Trust, Recommend de Profiles, recherche de Memory, détail de Prompts,
 Convert de Converter, Send d'API Explorer (HTTP 200), arborescence de Files, thème dans Settings. Les actions coûteuses sont branchées, mais n'ont pas été lancées.
- **2 bugs trouvés, corrigés et vérifiés :** **FIX-1** Recommend de Model Profiles affichait du JSON brut (`agent_type`/`display_name`
 manquaient dans le repli) ; **FIX-2** le détail de Prompts restait bloqué sur « Loading… » (`/prompts/{agent}` renvoie
 `{active:null,history:[]}` ; ce cas n'était pas prévu) : il lit maintenant `active`/`history` et affiche clairement « aucune version enregistrée ».
- **Correction d'affichage :** dans `TIER_MODEL`, le niveau S passe de `claude-sonnet-4-6` à `claude-sonnet-5` (il ne correspondait pas au serveur).

## Fichiers clés
- `dashboard/v2.html` — toute l'interface v2 (un seul fichier, ~3090 lignes, **40 onglets**)
- `dashboard/main.py` — routes `/` + `/v2`, `_serve_injected()`, `DASHBOARD_V2_DEFAULT`, `/api/mesh/health`
- [Dashboard Design System](/notes/dashboard-design-system-factory-dark-cursor-light) — le langage visuel que toute nouvelle fonction doit suivre
- `Components/Interface/design-system-source/` — fichiers d'origine de Factory et Cursor (DESIGN.md, theme.css,
 tokens.json, variables.css)

## Notes liées
- [Dashboard Design System](/notes/dashboard-design-system-factory-dark-cursor-light) · [Dashboard Architecture](/notes/dashboard-architecture) · 100 propositions (les 20 premières TERMINÉES)
- [Agent Command Center](/notes/agent-command-center-fleet-view) (le kanban Fleet) · [Goal Surface](/notes/goal-surface-one-goal-loop) · [Safety Floor](/notes/safety-cost-floor) (arrêt d'urgence)
