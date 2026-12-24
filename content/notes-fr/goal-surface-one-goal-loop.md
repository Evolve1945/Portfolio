> Construit le 2026-07-17 — deuxième élément du **bloc Surface** des 100 propositions
> (étape n° 5), après [Agent Command Center](/notes/agent-command-center-fleet-view). Désactivé derrière `GOAL_SURFACE_ENABLED`,
> sans blocage. Suite : **1324 au vert**. P91 (dashboard-v2) est le dernier point ouvert des 20 premiers.

## Pourquoi

La surface unique de Gemini-Agent : on donne un **objectif**, sans jamais choisir de mode.
Aujourd'hui, poser une question à l'écosystème oblige à choisir : une compétence ? le graphe ? la mémoire
RAG ? une recherche web ? la lecture d'une page ? La boucle d'objectif en fait des **capacités
interchangeables** : un planificateur en choisit une à chaque étape et observe le résultat jusqu'à pouvoir répondre.

## Comment ça marche
`orchestrator/goal_surface.py` · réglage `GOAL_SURFACE_ENABLED`

- **Les capacités sont fournies** sous la forme `{name: fn(query) -> str}`, toutes au même niveau.
 `build_default_capabilities()` branche des choix en lecture seule : `skills` (recherche dans l'index
 des compétences), `kgraph` (voisins), `recall` (bloc de faits), `research` (collecte web),
 `browser` (lecture propre d'une page). Un service manquant devient une observation d'erreur,
 jamais un plantage.
- **Planificateur** : une `llm_fn` fournie répond `CALL <capability> <input>` ou
 `FINISH <answer>` selon l'objectif, la liste des capacités et les observations. Sans
 llm_fn (ou si elle échoue ou répond n'importe quoi), une **règle déterministe à $0** choisit
 une capacité par mot-clé (URL : browser ; research/latest : research ; how-to : skills ;
 related : kgraph ; sinon recall) et conclut avec son observation.
- **Limité et sans blocage** : plafond strict `max_steps` (5 par défaut ; s'il est atteint, renvoie la
 meilleure réponse possible, `finished=False`) ; une erreur de capacité devient une
 observation à laquelle le planificateur peut réagir ; chaque étape est enregistrée
 (`GoalResult.steps` : capacité, demande, observation, réussite).
- **Point d'entrée** : `maybe_run_goal(goal)` — renvoie `None` quand le réglage est désactivé ou en cas
 d'erreur, donc `route()` de l'[omnibox](/notes/agentic-os-modules) garde son chemin habituel
 pour les objectifs. `route()` reste déterministe et sans modèle ;
 la boucle est l'appel suivant pour les routes `kind == "goal"`.

## Lien avec le planificateur et le DAG

La surface d'objectifs sert aux demandes *de conversation* : quelques appels en lecture seule et une
réponse. Tout ce qui demande d'écrire, une approbation ou plusieurs agents passe toujours
par le chemin des tâches (omnibox, tâche, planificateur et DAG), où s'appliquent [Safety Floor](/notes/safety-cost-floor)
et [Durable Execution](/notes/durable-execution-eval-ratchet).

## Fichiers clés
- `orchestrator/goal_surface.py` — GoalSurface, maybe_run_goal, heuristic_pick,
 build_default_capabilities
- Tests : `tests/test_goal_surface.py` (15) — suite 1324

## Réglage (DÉSACTIVÉ — voir `.env.example`)
`GOAL_SURFACE_ENABLED`

## Notes liées
- 100 propositions (étape n° 5 — P61+P62 FAITS, P91 ouvert) · [Agent Command Center](/notes/agent-command-center-fleet-view)
- [Skill System](/notes/skill-system-library-forge-injection) · [Memory Layer](/notes/memory-layer) · [Agentic OS Modules](/notes/agentic-os-modules)
