> Construit le 2026-07-13 (deuxième bloc, après [Safety Floor](/notes/safety-cost-floor)). 100 propositions,
> étapes n° 2 et n° 3. Tout est désactivé derrière des réglages, **sans blocage**, vérifié sans effet
> à l'arrêt. Suite : **1246 tests au vert**.

## Pourquoi ensuite

Le plancher de sécurité a rendu l'autonomie *sûre* ; ce bloc la rend *résistante
et capable de s'améliorer*. Les exécutions autonomes de nuit s'arrêtaient sur des limites d'utilisation et devaient
repartir de zéro : l'exécution durable corrige cela. Et laisser la forge activer
des compétences toute seule n'est raisonnable que si un contrôle de qualité l'empêche d'apprendre par cœur ses propres
exemples : c'est le rôle du cliquet d'évaluation.

## Exécution durable du DAG (P01 · P02 · P81)
`orchestrator/dag/checkpoint.py` · réglage `DAG_CHECKPOINT_ENABLED`

Une seule base de sauvegarde SQLite (`dag_checkpoint.db`) donne au [DAG Pipeline Engine](/notes/dag-pipeline-engine)
trois propriétés (principes de LangGraph / PydanticAI / Mastra) :

- **P01 points de sauvegarde** — l'état final et le résultat de chaque étape sont enregistrés
 au fur et à mesure ; une exécution interrompue reprend après la dernière étape terminée.
- **P02 interruption et reprise d'une étape** — la fonction d'une étape peut faire `raise NodeInterrupt(...)`
 pour mettre en pause SEULEMENT cette branche (une demande d'approbation), pendant que les autres
 continuent. `DAGExecutor.resume(pr, task_id, payload)` la relance avec la
 réponse de la personne. Nouveaux états `PAUSED` pour les tâches et pipelines ; une étape qui attend
 une branche en pause reste PENDING (non annulée), pour pouvoir être terminée à la reprise.
- **P81 reprise par relecture** — la sauvegarde EST le journal des étapes : `restore()` recrée
 une exécution à partir des états enregistrés, donc les étapes terminées ne sont PAS
 refaites (pas de nouvel appel au modèle pour un travail déjà fait). C'est moins cher que de
 relancer tout le graphe : la version pour une seule machine de la relecture de PydanticAI/Temporal.

Relié à `dag/executor.py` par un `checkpoint_store` fourni (None = ancien fonctionnement
sans sauvegarde). La gestion de NodeInterrupt est facultative : sans effet tant qu'une fonction
ne la déclenche pas.

## Chargement progressif des compétences (P31)
`orchestrator/skills/injector.py` · réglage `SKILL_PROGRESSIVE_ENABLED`

Un chargement à trois niveaux (standard Agent Skills) rend plus de 500 compétences presque gratuites dans le contexte :
- **niveau 1** `skills_index()` — un catalogue compact `name — description` des compétences
 autorisées pour l'agent (filtrées par son contrat), quelques dizaines de tokens chacune.
- **niveau 2** texte complet de la compétence — seulement pour les plus pertinentes (l'actuel
 `skills_block`) ; réglage activé, l'index du niveau 1 est placé devant, pour que le
 modèle voie aussi ce qu'il pourrait charger d'autre.
- **niveau 3** `load_skill_asset(name, asset)` — lecture à la demande, limitée à son dossier, d'un
 fichier d'aide ou de référence, seulement quand une étape en a vraiment besoin.

## Promotion soumise à évaluation (P32 · P52)
`orchestrator/evaluator/promotion_gate.py` · réglage `EVAL_PROMOTION_GATE_ENABLED`

- **P52 `eval_gate()`** — un seul contrôle réutilisable, qui fait passer à un candidat le jeu de référence
 d'un agent et répond : promouvoir ou bloquer. `make_skill_gate_fn()` l'adapte
 à la forme `gate_fn(name, body)` que le registre d'instructions
 et le `promote()` du [registre de compétences](/notes/skill-system-library-forge-injection) acceptent déjà : un contrôle, trois
 types d'éléments (instructions, contrat, compétence).
- **P32 `held_out_gate()`** — la variante pour la forge : évalue un candidat sur des
 cas de référence EXTÉRIEURS aux exemples qui l'ont produit (exclus par `source`), donc une
 compétence qui ne « réussit » que sur ses propres incidents (apprise par cœur) est repérée. La
 [forge de compétences](/notes/skill-system-library-forge-injection) gagne un `activation_gate` qui renvoie une
 compétence recalée dans la file d'approbation au lieu de l'activer automatiquement.

## Fichiers clés
- `orchestrator/dag/checkpoint.py` — DAGCheckpointStore, NodeInterrupt
- `orchestrator/dag/executor.py` — sauvegarde, restauration, pause et reprise
- `orchestrator/dag/models.py` — états PAUSED
- `orchestrator/skills/injector.py` — skills_index, load_skill_asset
- `orchestrator/skills/forge.py` — point d'accroche activation_gate
- `orchestrator/evaluator/promotion_gate.py` — eval_gate, held_out_gate, make_skill_gate_fn
- Tests : `tests/test_dag_checkpoint.py`, `test_skill_injector.py`, `test_promotion_gate.py`,
 `test_skill_forge.py` (+24 tests)

## Réglages (tous DÉSACTIVÉS — voir `.env.example`)
`DAG_CHECKPOINT_ENABLED` · `SKILL_PROGRESSIVE_ENABLED` · `EVAL_PROMOTION_GATE_ENABLED`

## Notes liées
- 100 propositions (étapes n° 2/n° 3 FAITES) · [Safety Floor](/notes/safety-cost-floor) · [Skill System](/notes/skill-system-library-forge-injection)
- [DAG Pipeline Engine](/notes/dag-pipeline-engine) · [Agentic OS Modules](/notes/agentic-os-modules)
