> Construit le 2026-07-16 — le premier élément du **bloc Surface** des 100 propositions
> (étape n° 5). Désactivé derrière `FLEET_VIEW_ENABLED`, sans blocage en cas d'erreur. Suite de tests : **1309 au vert**.
> Il reste P62 (surface d'objectifs, omnibox) et P91 (dashboard-v2) — deux gros chantiers.

## Pourquoi

Surveiller le système revenait à lire les journaux des tâches. La vue de flotte remplace cela par un
**kanban de toutes les exécutions** en un coup d'œil : en attente, en cours, en pause pour approbation,
terminées ou échouées — chaque carte indique son coût, ses tokens, son agent et les
actions possibles (annuler une exécution en cours). (Inspiré du centre de commande de Windsurf.)

## L'agrégateur pur (P61)
`orchestrator/fleet.py` · réglage `FLEET_VIEW_ENABLED`

- `build_fleet_board(tasks, active_only=False)` range les lignes de tâches brutes (au format de la table
 `tasks` du tableau de bord) dans cinq colonnes — **en attente, en cours, en attente
 d'approbation, terminées, échouées**. `normalize_status()` ramène les états de chaque producteur
 (queued, in_progress, done, error, …) à un nom de colonne unique.
- Chaque carte porte `cost_usd`, `tokens`, `agent`, un titre raccourci, `pending_approval`
 (état « paused » — une interruption P02 NodeInterrupt qui attend une personne) et `pausable`
 (état « running »). Les colonnes donnent le nombre et le coût cumulé ; les totaux donnent les exécutions en cours,
 celles en attente d'approbation et le coût total. `active_only` masque les colonnes terminées.
- Fonction pure, testable hors ligne (elle reçoit de simples listes). Sans blocage : une ligne mal formée est ignorée,
 jamais fatale. `empty_board()` est le tableau vide renvoyé quand le réglage est désactivé.

## Vue du tableau de bord
`dashboard/main.py` `GET /api/fleet` · vue « Fleet » de `dashboard/index.html`

- `GET /api/fleet?active_only=` fait passer les lignes `tasks` en direct dans `build_fleet_board` ;
 renvoie un tableau inactif `{enabled:false}` quand le réglage est désactivé (la vue indique alors
 comment l'activer).
- Une entrée de menu **Fleet** et une vue kanban affichent les colonnes ; les cartes en cours ont un bouton **Cancel**
 relié à `/api/tasks/bulk-cancel`, déjà existant. Vérifié en conditions réelles : l'adresse
 renvoie les bonnes colonnes et les bons totaux (en attente, terminées, en cours, coût total)
 quand le réglage est activé ; le JS passe `node --check`.

## Fichiers clés
- `orchestrator/fleet.py` — build_fleet_board, normalize_status, empty_board
- `dashboard/main.py` — `GET /api/fleet`
- `dashboard/index.html` — menu et vue Fleet + `renderFleet()` / `fleetCancel()`
- Tests : `tests/test_fleet.py` (10) — suite de 1309

## Réglage (DÉSACTIVÉ — voir `.env.example`)
`FLEET_VIEW_ENABLED`

## Notes liées
- 100 propositions (étape n° 5 — P61 FAIT ; P62/P91 ouverts) · [Interop + Quality](/notes/interop-quality)
- [Durable Execution](/notes/durable-execution-eval-ratchet) (« paused » = P02, en attente d'approbation) · [Agentic OS Modules](/notes/agentic-os-modules)
