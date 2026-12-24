## De quoi s'agit-il
Le disjoncteur (*circuit breaker*) est un mécanisme de protection intégré à l'orchestrateur. Quand un agent échoue 5 fois de suite, le disjoncteur « saute » : il suspend temporairement l'envoi de tâches à cet agent, pour que le système ne s'acharne pas sur un service en panne. Après un délai de récupération (60 secondes par défaut), il laisse passer une seule requête de test. Si elle réussit, le circuit se « referme » et l'agent reprend son travail normal. Sinon, l'attente double et le processus recommence.

## Pourquoi c'est important
Sans disjoncteur, un agent en panne provoquerait une avalanche : chaque tâche qui lui est envoyée échouerait, chaque échec déclencherait une nouvelle tentative, qui échouerait aussi, et tout le système s'épuiserait à gérer les échecs d'un seul composant. C'est ce qu'on appelle une panne en cascade, l'une des façons les plus courantes dont les systèmes distribués s'effondrent. Le disjoncteur limite les dégâts au composant en panne, laisse tourner le reste du système et reprend proprement une fois le problème réglé.

## Comment ça marche
Le disjoncteur a trois états : fermé (normal), ouvert (suspendu) et semi-ouvert (en test). À l'état fermé, les tâches passent normalement et chaque échec augmente un compteur. Quand ce compteur atteint le seuil (5), le disjoncteur s'ouvre. À l'état ouvert, toute tentative d'envoi échoue immédiatement avec une erreur « circuit open », sans appeler l'agent. Après le délai de récupération, il passe à l'état semi-ouvert.

À l'état semi-ouvert, une seule tâche peut passer. Un verrou empêche plusieurs requêtes de test de se glisser en même temps (une situation de concurrence connue, corrigée explicitement dans le code). Si la tâche de test réussit, le disjoncteur se referme et le compteur revient à zéro. Si elle échoue, il se rouvre et le délai double (attente exponentielle : 60 s, 120 s, 240 s, et ainsi de suite).

Chaque disjoncteur est attaché à un type d'agent précis. Celui de l'agent *researcher* saute indépendamment de celui de l'agent *coder*. Un événement est envoyé au tableau de bord et à la mémoire RAG à chaque ouverture ou fermeture, donc tout l'historique des pannes reste consultable.

## État actuel
Construit : la machine à trois états, le déclenchement par seuil, l'attente exponentielle, la correction du problème de concurrence à l'état semi-ouvert et l'envoi des événements au tableau de bord sont tous en service.

## Fichiers clés
- `orchestrator/orchestrator.py` : la classe `CircuitBreaker`, intégrée au module principal de l'orchestrateur

## Questions ouvertes et limites connues
- Le seuil d'échecs (5) et le délai de récupération (60 s) sont pour l'instant écrits en dur ; ils devraient être réglables par des variables d'environnement.

## Notes liées
- [Orchestrator](/notes/orchestrator) : utilise le disjoncteur à chaque envoi de tâche à un agent
- [Agent Mesh](/notes/agent-mesh) : les agents protégés contre les pannes en cascade
- [Watchdog](/notes/watchdog) : complète le disjoncteur en relançant les processus tombés
