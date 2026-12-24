## De quoi s'agit-il
Le Budget Guard contrôle les coûts de l'écosystème. Il suit chaque appel d'API en temps réel, additionne les coûts et fait respecter des limites strictes. Quand le plafond quotidien (1,00 $), mensuel (15,00 $) ou par pipeline (0,50 $) est atteint, il bloque les nouvelles tâches jusqu'à la remise à zéro, sans exception. Il prévient aussi à 80 % de chaque limite, ce qui laisse le temps d'intervenir avant le blocage.

## Pourquoi c'est important
Les appels aux API d'IA coûtent de l'argent réel. Sans Budget Guard, une tâche qui s'emballe, une boucle infinie ou un agent mal configuré pourrait dépenser en silence le budget d'un mois en quelques heures. Il permet à l'écosystème de tourner seul sans risque financier : même dans le pire des cas, la dépense maximale est le plafond mensuel configuré. Chaque tâche connaît son budget avant de démarrer, et aucune ne peut le dépasser.

## Comment ça marche
Le Budget Guard lit le coût de chaque appel dans une grille de prix (tarifs pour 1 000 tokens en entrée et en sortie, par modèle). Après chaque tâche, `record()` reçoit le nombre de tokens et le modèle utilisé ; le coût est calculé puis écrit dans une base SQLite.

Avant d'envoyer une nouvelle tâche, l'orchestrateur appelle `check_budget()`. Le Budget Guard cherche dans la base la dépense totale du jour et du mois. Si l'une des deux dépasse le plafond, il renvoie un signal de blocage et l'orchestrateur refuse de lancer la tâche. Elle attend alors dans la file l'ouverture du prochain budget (minuit pour le quotidien, le premier du mois pour le mensuel).

Des plafonds par tâche s'appliquent aussi : chaque type d'agent a un budget maximal de tokens dans son contrat. Avant d'appeler le modèle, le système estime la consommation (instructions système + consigne + contexte RAG) et refuse de continuer si elle dépasse la limite. Une seule grosse tâche ne peut donc pas consommer tout le budget du jour.

Quand la dépense atteint 80 % d'un plafond, le Budget Guard envoie une alerte Telegram, avant tout blocage. Si le plafond est réellement atteint, une deuxième alerte part et la raison est consignée dans le flux d'événements visible sur le tableau de bord.

## État actuel
 Construit : les plafonds quotidien, mensuel et par pipeline sont appliqués. Les plafonds de tokens par tâche sont actifs. Les alertes Telegram à 80 % et 100 % de chaque plafond sont branchées.

### Plafond de dépense quotidien par agent (P12, ajouté le 2026-07-13)
Les plafonds du Budget Guard sont globaux ; `precall_guard` limite le coût prévu d'UNE tâche. Aucun ne repère l'**accumulation** : une boucle de tentatives ou un échange sans fin entre deux agents, ce sont beaucoup de petits appels dans le budget qui s'additionnent (incidents documentés à 6,5 k$ et 47 k$). `orchestrator/router/ceiling.py` ajoute un plafond **par agent et par jour** (1,00 $ par défaut, modifiable avec `SPEND_CEILING_<AGENT>_USD`), suivi dans `ceiling.db` et appliqué au moment de l'appel dans `mesh/agent_server.py`. Désactivé derrière `SPEND_CEILING_ENABLED` ; un dépassement fait échouer la tâche. Voir [Safety Floor](/notes/safety-cost-floor).

## Fichiers clés
- `orchestrator/budget/guard.py` — classe principale : `record()`, `check_budget()`, plafonds par tâche
- `orchestrator/router/adapters.py` — grille de prix par modèle utilisée pour le calcul

## Questions ouvertes et limites connues
- La grille de prix est copiée à trois endroits (`adapters.py`, `gate.py`, `tool_loop.py`). La regrouper dans un seul module `orchestrator/router/rates.py` est un nettoyage prévu depuis l'audit des valeurs en dur.
- Les plafonds sont pour l'instant écrits dans le code ; ils devraient être lus dans des variables d'environnement, pour changer sans modifier le code.

## Notes liées
- [Orchestrator](/notes/orchestrator) — appelle le Budget Guard avant chaque envoi de tâche
- Security/Agent Contracts — budgets de tokens par agent, appliqués en plus des plafonds globaux
- Features/Implemented/Telegram Notifications — alertes de coût et de blocage
- [Anthropic API](/notes/anthropic-api) — la principale source de coûts d'API
- [Safety Floor](/notes/safety-cost-floor) — le plafond quotidien par agent (P12) complète ces plafonds
