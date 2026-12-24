## De quoi s'agit-il
Le planificateur prend un objectif complexe, écrit en langage courant, et le découpe en une suite structurée de tâches plus petites avant de commencer. Au lieu de donner directement à un agent un objectif flou comme « construis un outil de collecte pour ce site et teste-le », il en fait un plan explicite : étape 1 (agent architect : concevoir la structure), étape 2 (agent coder : la réaliser), étape 3 (agent tester : écrire et lancer les tests), étape 4 (agent reviewer : vérifier la qualité du code). Chaque étape connaît ses dépendances, donc le système les exécute dans le bon ordre.

## Pourquoi c'est important
Sans le planificateur, une tâche complexe échouerait (un seul agent débordé) ou se ferait dans le mauvais ordre (tester un code qui n'est pas encore écrit). Il donne à chaque tâche complexe une stratégie claire avant de commencer. Il rend aussi le système plus transparent : on voit exactement le plan avant d'approuver une tâche coûteuse, et ce plan est conservé pour relire le raisonnement plus tard.

## Comment ça marche
Le planificateur reçoit un objectif en langage courant par l'adresse `POST /plan`. Il appelle Claude Opus (ou Sonnet en secours) avec des consignes conçues pour produire un plan au format JSON : une liste d'étapes précisant le type d'agent, la consigne exacte, les étapes dont elle dépend et s'il faut l'approbation d'une personne avant de la lancer.

Le résultat est vérifié : champs obligatoires présents, types d'agents valides, aucun cycle dans les dépendances (un « cycle », c'est A qui dépend de B, qui dépend de A : une boucle infinie). Si la vérification échoue, le planificateur recommence avec un message expliquant l'erreur.

Le plan est ensuite remis au moteur de pipelines DAG, qui exécute les étapes dans le bon ordre et lance en parallèle celles qui sont indépendantes. Un mode `dry_run` permet de produire et de vérifier un plan sans l'exécuter, pour relire ce que le système compte faire avant de se lancer.

## État actuel
 Construit : planification directe par Opus avec Sonnet en secours, vérification du JSON, détection des cycles et adresse `POST /plan` avec essai à blanc sont en service.

## Fichiers clés
- `orchestrator/planner/planner.py` — planificateur principal : appel du modèle, vérification du JSON, détection des cycles
- `orchestrator/planner/__init__.py` — éléments exportés par le paquet

## Questions ouvertes et limites connues
- Les tâches échouées ne reviennent pas encore au planificateur pour un nouveau plan : elles échouent et vont dans la file d'échecs. Refaire le plan après un échec est une amélioration prévue.

## Notes liées
- [DAG Pipeline Engine](/notes/dag-pipeline-engine) — exécute le plan produit par le planificateur
- [Orchestrator](/notes/orchestrator) — appelle le planificateur pour les tâches complexes
- [Agent Mesh](/notes/agent-mesh) — les agents qui réalisent chaque étape prévue
- [Anthropic API](/notes/anthropic-api) — Opus pour planifier, Sonnet en secours
