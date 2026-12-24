> Index des composants pour **les 40 recommandations Agentic-OS** (sections A à H), construits pendant la
> session des 2026-07-05/06. Chaque module est autonome, testé, et **livré DÉSACTIVÉ
> derrière un réglage d'environnement** par défaut. Le **branchement a commencé** : quelques modules sont
> reliés au flux réel (voir plus bas) ; les autres restent désactivés en attendant le plan de branchement.
>
> Liste complète des fonctions par recommandation : Agentic OS — 40 recommandations.
> Les chemins sont sous `Ecosystem/orchestrator/` sauf indication contraire. **1104 tests au vert.**

## État du branchement (commencé le 2026-07-06)
Reliés au flux réel jusqu'ici (derrière un réglage, suite au vert) :
- **#32 traçage** ajouté dans `tool_loop.py` (arbre agent, modèle, outil ; sans effet quand il est désactivé).
- **API d'observation en lecture seule** sur l'orchestrateur : `/traces[/{id}]`, `/routines`, `/approvals`,
 `/policy/{agent}`, `/plugins`, `/slo`, `/facts`, `/threads`, `/user-model/review`,
 `/prompts/{agent}/versions` — 200 quand le module est actif, 503 propre quand il est désactivé.
- **#28 moteur de règles** consulté à titre indicatif dans `contracts/enforcer.py` (seulement si
 `POLICY_ENGINE_ENABLED` ; le contrat reste le contrôle principal ; laisse passer en cas d'erreur technique).
- **#7 appels système par capacités**, contrôle `SYSCALL_ENFORCE_ENABLED` dans `tool_loop.py` : les outils fichier/réseau/exécution
 sont vérifiés et consignés via `syscalls.authorize()` avant leur lancement ;
 inactif par défaut, laisse passer en cas d'erreur.
- **#15 graphe de connaissances** `KGRAPH_EXTRACT_ENABLED` : chaque tâche terminée ajoute des liens agent/modèle/
 projet au graphe intégré depuis le worker ; au mieux, sans jamais bloquer l'exécution.
- **#4 abonnés du bus d'événements** `BUS_SUBSCRIBERS_ENABLED` : `subscribers.py`, structure `BusConsumer`
 et un consommateur de journal d'audit lancé par l'orchestrateur ; lecture seule, désactivé par défaut.

**Branchement du 2026-07-17 (passe A : observation, passe B : gouvernance, suite 1339) :**
- **Passe A — vues de gouvernance du tableau de bord (lecture seule).** `dashboard/main.py` relaie
 l'API en lecture seule (`/api/gov/{traces,approvals,policy,facts,routines,user-model}`, transmission 503 « off ») ;
 une nouvelle section **Governance** dans `dashboard/v2.html` les affiche, avec
 des états vides sans blocage. `subscribers.py` gagne un consommateur **dashboard-forwarder**
 (bus vers `/api/events` du tableau de bord) dans `default_consumers()`.
- **#31 traitement des données personnelles** `PII_PIPELINE_ENABLED` : `router/router.py` masque le contenu avant
 un adaptateur CLOUD (`is_local=False`) et rétablit la réponse ; niveau local ignoré ; sans blocage ;
 l'audit ne garde que des nombres.
- **#29 approbations v2** `APPROVALS_V2_ENABLED` : les arrêts de la boucle d'outils sont soumis en MEDIUM (affichés,
 + rejetés automatiquement après délai) ; `_gate_monitor` de l'orchestrateur lance maintenant `sweep_timeouts()`.
- **Actions d'ÉCRITURE de gouvernance v2** : requêtes POST protégées par clé (`/approvals/{id}/resolve`,
 `/approvals/rule`, `/policy/reload`), relais du tableau de bord et boutons approuver, rejeter, recharger les règles.
- **#27 identification « zero trust »** `ZERO_TRUST_ENABLED` : le réseau crée un `X-Service-Token`
 à chaque envoi vers `/run` ; `_zt_guard` du serveur d'agent le vérifie (401 si le jeton est
 clairement mauvais, laisse passer en cas d'erreur technique). Termine le niveau 2.
- **#18 mémoire « faits d'abord » (niveau 3)** `FACTS_INJECT_ENABLED` : `agent_server._facts_context_block`
 place les FAITS CONNUS les plus sûrs (`FactStore.facts_block`) en tête des instructions d'un agent.
 Lecture seule, sans blocage : ajoute des faits au contexte, n'agit jamais. (Les tâches de fond du moteur de routines étaient
 déjà enregistrées dans `_routine_loop` ; elles tournent avec `ROUTINE_ENGINE_ENABLED`, en proposition seulement.)
- **#18 routine d'extraction des faits (niveau 3)** `FACTS_DISTILL_ENABLED` : `memory/distill_wiring.py`
 enregistre `make_distill_routine` dans le RoutineEngine : les tâches récentes passent par un extracteur
 d'abord local, qui produit des faits candidats avec **0,4 de confiance** (des propositions, pas des affirmations) ; un désaccord crée une
 tâche de revue pour l'agent mémoire. Remplit le FactStore affiché par `FACTS_INJECT_ENABLED`.
- **#19 mise à jour du profil utilisateur (niveau 3)** `USER_MODEL_CURATE_ENABLED` : `memory/usermodel_wiring.py`
 enregistre une routine qui lit `agents/*/corrections.md` avec un extracteur d'abord local ; 
 `learn_from_corrections` écrit des préférences CANDIDATES (non approuvées, 0,4) dans la file de revue.
 Soumis à approbation : propose un changement de profil, ne l'applique jamais. **Termine le niveau 3.**
- **#22 outils de navigation — pilote Playwright (niveau 4)** `BROWSER_DRIVER_ENABLED` : `tools/playwright_driver.py`
 `PlaywrightDriver` réalise l'interface browser_tools avec Chromium sans fenêtre ; `build_browser_driver()`
 se charge à la demande et sans blocage (aucune installation forcée). La boucle d'outils y dirige les outils `browser_*`.
- **#24 enveloppe automatique de commandes (niveau 4)** `CLI_TOOLS_ENABLED` : la boucle d'outils propose au modèle les schémas `cli_<name>`
 approuvés et dirige leurs appels vers `handle_cli_tool` — soumis à approbation, isolé, sans shell. Sans blocage.

**Niveau 4 TERMINÉ (2026-07-20, suite 1411) :**
- **#23 contrôle du bureau** `DESKTOP_TOOLS_ENABLED` : nouveau `tools/desktop_controller.py`, `PyAutoGuiController`
 (capture, OCR, clic, saisie, touches, application active avec PyAutoGUI, et pytesseract/titre de fenêtre en option) ; à la demande, sans blocage.
 La boucle d'outils ajoute `DESKTOP_TOOLS_SCHEMA` et dirige `desktop_*` (risque ÉLEVÉ, contrôle `DESKTOP_APP_ALLOWLIST` et audit). +12 tests.
- **#30 enregistrement automatique des extensions** `PLUGIN_AUTOREGISTER_ENABLED` : nouveau `plugins/auto_register.py` — l'adresse `/plugins/scan`
 met en quarantaine les dépôts nouvellement découverts dans le registre (les approuvés et rejetés ne changent pas). +7 tests.
- **Contrôle des appels par jeton de capacité** `CAPABILITY_ENFORCE_ENABLED` (nécessite `ZERO_TRUST_ENABLED`) : `syscalls.Syscalls`
 porte un `cap_token` par tâche ; `authorize()`/`_guard()` vérifient `identity.verify_capability_token` (signé, lié à la tâche,
 valable 30 min, révocable) après le contrôle du contrat ; `tool_loop._mint_cap_token()` en crée un par tâche. +11 tests.
 **Les 4 outils du niveau 4 sont branchés (navigateur #22 · CLI #24 · bureau #23 · extensions #30), avec les jetons de capacité.**
- **BusConsumer de notification** (suite 1416) `subscribers.notifier_consumer()` : envoie les événements importants
 (niveau ≥ warn, ou toujours en alerte) vers Discord/Telegram, avec la configuration de canaux existante ; dans
 `default_consumers()` ; ne fait rien s'il n'est pas configuré ; sans blocage. Derrière `BUS_SUBSCRIBERS_ENABLED`.
- **Actions d'écriture de gouvernance v2** (suite 1423) `POST /approvals/resolve-batch`, `DELETE /approvals/rule`,
 `POST /policy/dry-run` (qui s'appuient sur `approvals_v2.resolve_batch`/`remove_rule` et `policy_engine.dry_run_diff`),
 protégées par clé, avec les relais `/api/gov/*` et l'interface v2 (approbation ou rejet par lot, suppression d'une règle, comparaison à blanc).
- **BusConsumer RAG** (suite 1428) `subscribers.rag_consumer()` : indexe les événements importants dans le RAG (`rag.RAGClient`
 synchrone) pour retrouver l'historique. Construit et testé, mais **PAS dans `default_consumers()`** : l'ajout
 d'événements au RAG passe déjà par `dashboard_forwarder`, `/api/events`, `RAGPipeline.ingest_event` ; ceci est la
 variante sans tableau de bord (à brancher *à la place* du relais, pas en plus, pour ne pas indexer deux fois).
 **AGENTIC_OS_WIRING_PLAN TERMINÉ À 100 %.** Chaque recommandation est construite et branchée (désactivée, sans blocage) ; il reste les
 80 propositions plus larges et le choix des réglages à activer, pas du « branchement ».

Tout le reste des tableaux ci-dessous est encore désactivé. Les niveaux restants sont dans Agentic OS — Wiring Plan.

## A. Noyau agentique
| Réf. | Module | Ce qu'il fait | Réglage |
|---|---|---|---|
| #1 | `tools/registry.py` | boucle d'outils universelle pour tous les agents, pilotée par les contrats | (contract) |
| #2 | `intents.py` | classement typé des intentions, routage déterministe | `INTENT_ROUTING_ENABLED` |
| #3 | `mesh/supervisor.py` | table des processus d'agents et redémarrage un par un (`/mesh/*`) | `SUPERVISOR_ENABLED` |
| #4 | `bus.py` | bus d'événements SQLite, position de chaque consommateur (`/bus/*`) | `EVENT_BUS_ENABLED` |
| #5 | `durable_queue.py` | file persistante, réservations, délai de visibilité | `DURABLE_QUEUE_ENABLED` |
| #6 | `mesh/a2a.py` | cartes d'agents A2A et découverte (`/card`, `/mesh/cards`) | — |
| #7 | `syscalls.py` | façade pour les effets de bord, avec contrôle des capacités et audit | (contract) |
| #8 | `threads.py` | sessions de travail reprenables, contexte limité par un budget de tokens | — |

## B. Autonomie et objectifs
| Réf. | Module | Ce qu'il fait | Réglage |
|---|---|---|---|
| #9 | `goals.py` | registre d'objectifs, avancement lié aux tâches, objectifs permanents (`/goals`) | — |
| #10 | `brain/autonomy.py` | niveau d'autonomie 0 à 3, arrêt d'urgence et part de budget (`/autonomy`) | `AUTONOMY_LEVEL` |
| #11 | `research/web_search.py` | chaîne Tavily, Brave, DDG sans clé, et registre des sources | `RESEARCH_WEB_ENABLED` |
| #12 | `routines.py` | moteur de routines aux heures creuses et suivi de leur efficacité | `ROUTINE_ENGINE_ENABLED` |
| #13 | `postmortem.py` | regroupement des échecs, note d'analyse des causes, tâche de correction | (routine) |
| #14 | `simulate.py` | essai à blanc : aperçu du coût et de l'étendue (`/task/simulate`) | — |

## C. Mémoire et connaissances
| Réf. | Module | Ce qu'il fait | Réglage |
|---|---|---|---|
| #15 | `memory/kgraph.py` | graphe de connaissances intégré, liens datés (`/graph/*`) | — |
| #16 | `dashboard` `/api/rag/chat` | discussion avec le coffre v2 : refus net et score d'ancrage | — |
| #17 | `memory/consolidate.py` | rapports de consolidation du coffre, EN PROPOSITION SEULEMENT | (routine) |
| #18 | `memory/facts.py` | séparation épisodique/sémantique, extraction, faits d'abord | (routine) |
| #19 | `memory/user_model.py` | profil de préférences approuvées ajouté aux instructions des agents | `USER_MODEL_ENABLED` |
| #20 | `memory/writeback.py` | résultat de l'IA enregistré en note avec ses liens (`/vault/save`) | — |

## D. Outils et environnement
| Réf. | Module | Ce qu'il fait | Réglage |
|---|---|---|---|
| #21 | `syscalls.proc_exec` | toute exécution de code en bac à sable ; exécution directe refusée | `SANDBOX_FALLBACK_ENABLED` |
| #22 | `tools/browser_tools.py` | actions du navigateur classées par risque, liste de sites autorisés | (contract) |
| #23 | `tools/desktop_tools.py` | outils de contrôle de l'ordinateur, risque ÉLEVÉ, liste d'applications autorisées | `DESKTOP_TOOLS_ENABLED` |
| #24 | `tools/cli_registry.py` | découverte de commandes, file de sélection et exécution isolée | (approval) |
| #25 | `workspace.py` | espaces de travail par tâche, stockage des résultats, sauvegarde et retour arrière | — |
| #26 | `router/adapters.LocalAdapter` | niveau local à 0 $ dans l'échelle de routage | `LOCAL_TIER_ENABLED` |

## E. Sécurité et gouvernance
| Réf. | Module | Ce qu'il fait | Réglage |
|---|---|---|---|
| #27 | `mesh/identity.py` | jetons de service HMAC et de capacité, révocation | `ZERO_TRUST_ENABLED` |
| #28 | `policy_engine.py` + `config/policy.yaml` | un seul fichier de règles déclaratif, comparaison à blanc | `POLICY_ENGINE_ENABLED` |
| #29 | `approvals_v2.py` | score de risque, traitement par lot, délais, règles permanentes | `APPROVALS_V2_ENABLED` |
| #30 | `plugins/supply_chain.py` | quarantaine par défaut, analyse, empreinte figée | — |
| #31 | notes internes | anonymisation réversible, cloud, rétablissement, audit | `PII_PIPELINE_ENABLED` |

## F. Observation et amélioration continue
| Réf. | Module | Ce qu'il fait | Réglage |
|---|---|---|---|
| #32 | `tracing.py` | arbre d'étapes par tâche, cumuls, les plus lentes et les plus chères | `TRACING_ENABLED` |
| #33 | `router/policy.py` | routage selon le coût, petit modèle d'abord (session 1) | `ROUTER_POLICY_ENABLED` |
| #34 | `evaluator/harness.py` | tests de régression sur un jeu de référence, essai limité et alarmes | `EVAL_HARNESS_ENABLED` |
| #35 | `prompts/registry.py` | instructions versionnées, promotion après évaluation, retour arrière | `PROMPT_REGISTRY_ENABLED` |
| #36 | `slo.py` | objectifs de service, budgets d'erreur, alertes de consommation, page d'état | `SLO_ENABLED` |

## G. Interfaces
| Réf. | Module | Ce qu'il fait | Réglage |
|---|---|---|---|
| #37 | `voice/conversation.py` | conversation vocale en boucle, interruption possible, outils en cours d'appel | `VOICE_V2_ENABLED` |
| #38 | `remote.py` | génération du manifeste PWA et du service worker, accès limité au tailnet, journal d'accès | `REMOTE_ACCESS_ENABLED` |
| #39 | `omnibox.py` | une seule entrée en langage naturel, routage par intention (tâche/réponse/objectif) | `OMNIBOX_ENABLED` |

## H. Plateforme
| Réf. | Module | Ce qu'il fait | Réglage |
|---|---|---|---|
| #40 | `ops/backup.py`, `ops/doctor.py`, `ops/boot.py`, `ops/cli.py` + `docker-compose.yml` + `deploy/*` | sauvegarde et restauration vérifiées de l'état, diagnostic de l'environnement, démarrage ordonné avec contrôles de santé, commandes d'exploitation, lanceurs conteneur et Windows | — (scripts) |

**Les 40 sont construits — 1068 tests au vert.** Ensuite : Agentic OS — Wiring Plan, reporté.

## Sécurité du dépôt (ajoutée avec H)
- **Détecteur de secrets** actif avant chaque commit (`.githooks/` + `core.hooksPath`) — empêche d'enregistrer des clés, pour que le dépôt puisse devenir public.
- `docs/PUBLIC_RELEASE_CHECKLIST.md` — étapes avant publication.
- **`Clones/code-sandbox` reste PRIVÉ** (exécution de code arbitraire) — son propre `PRIVATE.md`/`.gitignore` ; exclu de tout dépôt Clones public.

## Nouvelles adresses d'API (orchestrateur :8765)
`/autonomy` · `/bus/{poll,peek,stats}` · `/intent/classify` · `/goals` · `/task/simulate` ·
`/mesh/{processes,cards}` + cycle de vie · `/graph/*` · `/vault/save`. Le tableau de bord relaie déjà
`/api/autonomy` ; le reste attend le branchement.

## Notes liées
- Agentic OS — 40 recommandations — liste complète des fonctions et priorités
- Agentic OS — Wiring Plan — comment ces modules désactivés seront activés (reporté)
- Vision future

## Système de compétences (ajouté le 2026-07-12, suite 1151 au vert)

| Module | Fichier | Réglage | État |
|---|---|---|---|
| Bibliothèque de compétences (500) | `skills/<cat>/<name>/SKILL.md` (29 catégories) | — | construit, contrôlé par le lint |
| Registre des compétences | `orchestrator/skills/registry.py` | — (passif) | construit |
| Forge de compétences | `orchestrator/skills/forge.py` | `SKILL_FORGE_ENABLED` | désactivé |
| Chercheur de compétences | `orchestrator/skills/hunter.py` | `SKILL_HUNT_ENABLED` | désactivé |
| Injecteur de compétences | `orchestrator/skills/injector.py` | `SKILLS_INJECT_ENABLED` | désactivé |
| Code de liaison | `orchestrator/skills/wiring.py` (routines + git + miroir) | réglages de la forge et de la recherche | désactivé |
| Miroir | `scripts/sync_skills.py` vers `~/.claude/skills` (les 50 principales + une compétence d'index) | — | construit |
| Contrôle lint | `scripts/skill_lint.py` (`--all`, `--dedup`) | — | construit |

Détails : [Skill System](/notes/skill-system-library-forge-injection) · feuille de route : 100 propositions

## llm_fn de la forge + fonctions issues de TikTok (ajoutées le 2026-07-13, suite 1184 au vert)

| Module | Fichier | Réglage | État |
|---|---|---|---|
| llm_fn de la forge (local puis Sonnet) | `orchestrator/skills/llm.py` | suit les réglages de la forge | construit |
| Recherche dans les tendances GitHub | `orchestrator/skills/trending.py` | `SKILL_TRENDING_INTERVAL_S` | désactivé (demande la recherche active) |
| Niveau RAG à 0 $, grep d'abord | `rag/grep_search.py` | `RAG_GREP_FIRST_ENABLED` | désactivé |
| Lecture du navigateur économe en tokens | `tools/browser_tools.py` `browser_read_refs` | — (accès au navigateur prévu par le contrat) | construit |
| Mode de réponse concise | `agents/prompts.py` `AGENT_CONCISE_MODE` | `AGENT_CONCISE_MODE` | désactivé |
| +4 compétences (504 au total) | session-handoff, codex-adversarial-review, notebooklm-bridge, content-cascade | — | construit, lint sans erreur |

La bibliothèque compte maintenant **504** compétences. 25 dépôts externes clonés dans `Projects/Repos/` et mis en quarantaine dans
le PluginRegistry. Détails : TikTok Inbox — Features & Repos.

## Plancher de sécurité et de coût (ajouté le 2026-07-13, suite 1222 au vert)

100_PROPOSITIONS, étape n° 1. Tout est désactivé et sans blocage ; vérifié sans effet à l'arrêt.

| Module | Fichier | Réglage | État |
|---|---|---|---|
| P12 plafond de dépense quotidien par agent | `orchestrator/router/ceiling.py` | `SPEND_CEILING_ENABLED` | **ACTIF depuis le 2026-07-17** (activation n° 1) |
| P13 détecteur de boucles | `orchestrator/tool_loop.py` `LoopDetector` | `LOOP_DETECT_ENABLED` | **ACTIF depuis le 2026-07-17** (activation n° 1) |
| P41 autorisations par couches | `orchestrator/permissions.py` | `LAYERED_PERMISSIONS_ENABLED` | désactivé |
| P42 contrôle par classement en deux étapes | `orchestrator/classifier_gate.py` | `CLASSIFIER_GATE_ENABLED` | désactivé |

Détails : [Safety Floor](/notes/safety-cost-floor) · feuille de route : 100 propositions (étape n° 1 FAITE)

## Exécution durable + cliquet d'évaluation (ajoutés le 2026-07-13, suite 1246 au vert)

100_PROPOSITIONS, étapes n° 2/n° 3. Tout est désactivé et sans blocage ; vérifié sans effet à l'arrêt.

| Module | Fichier | Réglage | État |
|---|---|---|---|
| P01/P02/P81 DAG durable (sauvegarde, reprise, relecture, interruption) | `orchestrator/dag/checkpoint.py` | `DAG_CHECKPOINT_ENABLED` | désactivé |
| P31 chargement progressif des compétences (index + chargeur) | `orchestrator/skills/injector.py` | `SKILL_PROGRESSIVE_ENABLED` | désactivé |
| P32/P52 promotion soumise à évaluation (données réservées + gate_fn unifiée) | `orchestrator/evaluator/promotion_gate.py` | `EVAL_PROMOTION_GATE_ENABLED` | désactivé |

Détails : [Durable Execution](/notes/durable-execution-eval-ratchet) · feuille de route : 100 propositions (étapes n° 2/n° 3 FAITES)

## Bloc coût + mémoire (ajouté le 2026-07-13, suite 1270 au vert)

100_PROPOSITIONS, étapes n° 4/n° 6. Les modules P## sont désactivés et sans blocage ; les règles de Karpathy
sont **actives** (changement de la constitution, sans réglage).

| Module | Fichier | Réglage | État |
|---|---|---|---|
| P11 séparation des modèles architecte/éditeur | `orchestrator/router/architect_editor.py` | `ARCHITECT_EDITOR_ENABLED` | désactivé |
| P21 mémoire à trois niveaux (core/recall/archival) | `orchestrator/memory/tiers.py` | `MEMORY_TIERS_ENABLED` | désactivé |
| P22 consolidation des faits ADD/UPDATE/DELETE/NOOP | `orchestrator/memory/fact_consolidation.py` | `FACT_CONSOLIDATION_ENABLED` | désactivé |
| Règles de code de Karpathy (SIMPLICITÉ/CIBLÉ/ORIENTÉ OBJECTIF) | `orchestrator/agents/rules.py` | — (actif) | **appliqué** |

Détails : [Cost + Memory Block](/notes/cost-memory-block) · feuille de route : 100 propositions (étapes n° 4/n° 6 FAITES)

## Interopérabilité + qualité (ajoutées le 2026-07-16, suite 1299 au vert)

100_PROPOSITIONS, étape n° 7. Les deux sont désactivés et sans blocage ; vérifiés sans effet à l'arrêt.

| Module | Fichier | Réglage | État |
|---|---|---|---|
| P51 évaluation de la trace (noter les étapes intermédiaires) | `orchestrator/evaluator/trace_grader.py` | `TRACE_GRADING_ENABLED` | désactivé |
| P71 contrôle du standard ouvert SKILL.md (garder les résultats de la forge portables) | `orchestrator/skills/standard.py` | `SKILL_STANDARD_GATE_ENABLED` | désactivé |

Détails : [Interop + Quality](/notes/interop-quality) · feuille de route : 100 propositions (étape n° 7 FAITE)

## Surface — Agent Command Center (ajouté le 2026-07-16, suite 1309 au vert)

100_PROPOSITIONS, étape n° 5 (commencée). Désactivé et sans blocage ; tableau inactif à l'arrêt.

| Module | Fichier | Réglage | État |
|---|---|---|---|
| P61 Agent Command Center (kanban de la flotte : exécutions par état, coût, approbation, annulation) | `orchestrator/fleet.py` + `/api/fleet` du tableau de bord + vue Fleet | `FLEET_VIEW_ENABLED` | **ACTIF depuis le 2026-07-17** (activation n° 1) |
| P62 surface d'objectifs (capacités choisies à chaque étape, sans modes) | `orchestrator/goal_surface.py` | `GOAL_SURFACE_ENABLED` | désactivé |
| P91 tableau de bord v2 (six sections en langage simple sur `/v2`) | `dashboard/v2.html` + adresse `/v2` | `DASHBOARD_V2_DEFAULT` (change `/`) | désactivé |

**La liste des 20 premières 100_PROPOSITIONS est TERMINÉE (2026-07-17).**
Détails : [Agent Command Center](/notes/agent-command-center-fleet-view) · [Goal Surface](/notes/goal-surface-one-goal-loop) · [Dashboard V2](/notes/dashboard-v2) · feuille de route : 100 propositions (étape n° 5 FAITE)
