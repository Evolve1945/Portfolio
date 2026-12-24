## De quoi s'agit-il
Le DAG Pipeline Engine (graphe orienté acyclique) exécute des enchaînements dont les tâches dépendent les unes des autres. Un DAG permet d'exprimer : « faire A et B en parallèle, puis C quand les deux sont finies, et si C réussit, faire D et E en parallèle ». Le moteur lit ces définitions dans des fichiers YAML, calcule l'ordre d'exécution, lance en même temps les étapes indépendantes et annule les suivantes si une étape échoue.

## Pourquoi c'est important
Le vrai travail n'est pas toujours linéaire. Construire une fonction demande de concevoir (architect), coder (coder), tester (tester) et relire (reviewer), mais le test et la relecture peuvent parfois avancer en parallèle. Sans ce moteur, tout s'exécute une étape à la fois : c'est plus lent, et on ne peut pas exprimer de condition (lancer cette étape seulement si la précédente a réussi). Le moteur permet à l'écosystème de mener efficacement des projets complexes en plusieurs étapes.

## Comment ça marche
Un pipeline est un fichier YAML avec une liste d'étapes. Chaque étape a un nom, un type d'agent, une consigne et, en option, une liste `depends_on` et un réglage `gate` (attendre ou non l'approbation d'une personne avant de la lancer). Le moteur lit cette définition, construit le graphe des dépendances et commence.

Les étapes sans dépendance démarrent tout de suite. À chaque étape terminée, le moteur cherche celles dont toutes les conditions sont remplies et les lance. Les branches indépendantes tournent en même temps dans un groupe de threads (jusqu'à 8 étapes par défaut). Si une étape échoue, toutes celles qui en dépendent sont marquées comme annulées, sans être tentées.

Le planificateur utilise ce moteur pour l'exécution : il produit un plan JSON, remis à l'exécuteur, qui le suit exactement. On peut aussi écrire des pipelines YAML à la main et les envoyer à l'orchestrateur, ce qui est utile pour des enchaînements répétés comme « récupération hebdomadaire des données, traitement, rapport, notification ».

## État actuel
 Construit : définitions YAML/JSON, exécution en parallèle, résolution des dépendances, annulation en cas d'échec et liaison avec le planificateur sont en service.

## Fichiers clés
- `orchestrator/dag/` — module du moteur
- `orchestrator/dag/executor.py` — exécution, groupe de threads, résolution des dépendances

## Questions ouvertes et limites connues
- Il n'y a pas encore d'éditeur visuel dans le tableau de bord. Les pipelines s'écrivent pour l'instant à la main en YAML.
- Le contexte d'un échec ne revient pas encore au planificateur pour qu'il refasse son plan : les étapes suivantes sont simplement annulées.

## Notes liées
- [Planner](/notes/planner) — produit le plan que le moteur exécute
- [Orchestrator](/notes/orchestrator) — envoie chaque étape dans la file des agents
- Components/Security/Approval Gates — `gate: true` dans une étape déclenche une pause pour approbation
