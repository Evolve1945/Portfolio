## De quoi s'agit-il
La boucle d'outils permet aux agents d'utiliser des outils sur plusieurs étapes de raisonnement, pas une seule fois. Au lieu de faire un appel et de rendre un résultat, l'agent peut lire un fichier, analyser son contenu, écrire, exécuter le code, vérifier la sortie et corriger les erreurs, le tout dans une seule tâche, en réfléchissant à chaque étape. Un simple générateur de texte devient ainsi capable de résoudre un problème par essais successifs.

## Pourquoi c'est important
La plupart des tâches complexes ne se résolvent pas en une étape. Écrire et vérifier du code demande au minimum : écrire, exécuter, lire l'erreur, corriger, exécuter à nouveau. Sans cette boucle, l'agent coder ne pourrait qu'écrire du code, sans le tester ni le corriger. C'est elle qui donne aux agents une vraie capacité à résoudre des problèmes, utile pour un travail d'ingénierie réel et pas seulement pour des premiers jets.

## Comment ça marche
La boucle utilise la fonction officielle `tool_use` de l'API d'Anthropic. Au début d'une tâche, l'agent reçoit des outils avec sa consigne, aujourd'hui : `execute_code`, `read_file`, `write_file` et `list_files`. Le modèle choisit lequel utiliser d'abord. La boucle lance l'outil, récupère la sortie, la renvoie au modèle dans la conversation et demande : et ensuite ? Cela continue jusqu'à ce que le modèle dise avoir terminé, ou jusqu'à la limite de 10 tours.

Chaque appel est vérifié avant exécution : les chemins de fichiers sont contrôlés pour empêcher de sortir du dossier autorisé (une consigne malveillante pourrait l'essayer), et le code s'exécute dans le Code Sandbox. Les appels d'outils et leurs résultats sont tous consignés dans le flux d'événements.

La boucle est activée pour les agents coder et tester, ceux qui ont le plus besoin d'un travail par essais. Les autres gardent le mode à un seul appel. La variable `TOOL_LOOP_AGENTS` détermine quels agents l'utilisent.

## État actuel
 Construit : 4 outils actifs (`execute_code`, `read_file`, `write_file`, `list_files`). 10 tours au maximum. Protection des chemins en place. Le code passe par le bac à sable Docker. Relié à l'exécution des tâches de l'orchestrateur.

### Contrôles dans `_dispatch_inner` (dans l'ordre, tous désactivés et sans blocage)
Chaque appel d'outil passe par ces contrôles avant de s'exécuter :
1. **Contrat** — un outil hors de la liste autorisée de l'agent est refusé.
2. **Capacités** (réf. #7, `SYSCALL_ENFORCE_ENABLED`) — vérification des capacités selon le contrat, avec audit.
3. **Détecteur de boucles** (P13, `LOOP_DETECT_ENABLED`) — un même `(tool, args)` au-delà de `LOOP_DETECT_THRESHOLD` (4 par défaut) arrête la branche et ouvre une demande d'approbation. Neuf à chaque exécution. Voir [Safety Floor](/notes/safety-cost-floor).
4. **Classement** (P42, `CLASSIFIER_GATE_ENABLED`) — avis local bon marché, puis jugement par Sonnet selon des règles de blocage ; ne voit que la consigne et la commande exacte (résiste aux injections). Voir [Safety Floor](/notes/safety-cost-floor).

## Fichiers clés
- `orchestrator/tool_loop.py` — classe `ToolLoop`, définition des outils, tours, protection des chemins, `LoopDetector` (P13), `_classifier_gate` (P42)
- `orchestrator/sandbox/sandbox.py` — Code Sandbox appelé par l'outil `execute_code`
- `orchestrator/classifier_gate.py` — contrôle de sécurité en deux étapes (P42)

## Questions ouvertes et limites connues
- Les 4 outils actuels sont un point de départ. On pourrait ajouter `search_web`, `query_memory` et `call_agent` (pour qu'un agent délègue une partie du travail).
- Le nombre maximal de tours se règle avec une variable d'environnement et vaut 10 par défaut (10 pourra être ajusté selon l'usage).

## Notes liées
- [Code Sandbox](/notes/code-sandbox) — exécution isolée du code pour l'outil `execute_code`
- [Agent Mesh](/notes/agent-mesh) — les agents coder et tester utilisent la boucle
- [Planner](/notes/planner) — prépare les étapes avant que la boucle ne les exécute
- Security/Agent Contracts — la liste d'outils autorisés par agent
- [Safety Floor](/notes/safety-cost-floor) — le détecteur de boucles (P13) et le classement (P42) se trouvent dans cette boucle
