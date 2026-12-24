## De quoi s'agit-il
L'orchestrateur est le moteur central du Claude Ecosystem. Il est au cœur de chaque opération : recevoir les demandes, choisir l'agent IA qui doit s'en occuper, envoyer le travail, suivre l'avancement, gérer les échecs et rendre compte des résultats. Toutes les capacités de l'écosystème passent par lui. Il tourne comme un serveur web sur le port 8765 et reste toujours actif.

## Pourquoi c'est important
Sans l'orchestrateur, l'écosystème n'est qu'une collection de scripts sans lien. C'est lui qui en fait un ensemble cohérent. Il applique les limites de coût avant de dépenser, les règles de sécurité avant d'exécuter un contenu non fiable, garde une file par priorité pour que les tâches urgentes ne restent jamais bloquées derrière le travail de fond, et se remet des échecs automatiquement au lieu de s'arrêter en silence.

## Comment ça marche
Quand une tâche arrive (tableau de bord, Telegram, planification ou API), l'orchestrateur :
1. Recherche les injections dans les instructions et classe le niveau de confiance de tout contenu externe
2. Vérifie la clé d'API
3. Vérifie le budget — si la limite du jour est atteinte, la tâche attend ou est refusée
4. Applique le contrat de l'agent — un outil interdit ou un budget de tokens dépassé lève ContractViolation et envoie la tâche dans la file d'échecs
5. Enrichit la tâche avec le contexte RAG de tâches passées semblables
6. L'envoie à l'agent spécialisé adapté (18 types dans le réseau HTTP)
7. En cas d'échec, consulte le disjoncteur — des échecs répétés suspendent l'agent pour un temps
8. En cas de succès, note le résultat et ajoute les meilleurs à la base vectorielle

L'orchestrateur échange en temps réel avec le tableau de bord : il envoie les changements d'état par WebSocket, pour que l'affichage reste toujours à jour.

## État actuel
[construit] En service sur le port 8765. File, disjoncteur, sécurité, budget, contrats et envoi aux agents fonctionnent. 23 types d'agents dans AGENT_CONFIG. Instructions système partagées importées depuis `agents/prompts.py` (source unique : aucun écart entre l'orchestrateur et les serveurs du réseau).

## Fichiers clés
- `orchestrator/orchestrator.py` — moteur principal : file par priorité, disjoncteur, envoi des tâches, file d'échecs, nouvelles tentatives, AGENT_CONFIG (23 agents)
- `orchestrator/agents/prompts.py` — source unique des instructions système de plus de 18 agents (tâche 110)
- `orchestrator/budget/guard.py` — contrôle du coût avant chaque tâche
- `orchestrator/security/sanitizer.py` — recherche des injections
- `orchestrator/router/__init__.py` — choix du modèle et solution de secours
- `orchestrator/contracts/enforcer.py` — application des contrats à l'envoi (y compris bash_denylist)

## Résumé de la configuration des agents

| Catégorie | Agents | Modèle |
|---|---|---|
| orchestration | orchestrator, planner, scheduler, executor | Sonnet / Haiku |
| développement | architect, coder, reviewer, tester, designer | Sonnet |
| opérations | devops, security, monitor | Sonnet / Haiku |
| renseignement | researcher, analyst, documenter | Haiku |
| contenu | writer, summarizer | Haiku |
| multimodal | vision, memory | Sonnet / Haiku |

## Points résolus
- [x] bash_allowlist lue mais non appliquée à l'exécution — RÉSOLU. bash_denylist est maintenant appliquée par `_check_bash_command()` dans enforcer.py.
- [x] Instructions système différentes entre orchestrator.py et agent_server.py — RÉSOLU. Les deux importent depuis `agents/prompts.py`.

## Questions ouvertes et limites connues
- Tâche 100, phase 1 [construit] 2026-05-15 : `orchestrator/executor/executor.py` (AgentExecutor) extrait. Le planificateur (`orchestrator/planner/`) et le routeur (`orchestrator/router/`) sont aussi séparés. Orchestrator.py délègue `run()` à `AgentExecutor.build_run_fn()`. Un découpage plus poussé (refonte complète du planificateur) reste facultatif.
- Tâche 116 [construit] 2026-05-19 : `orchestrator/evaluator/improver.py` (PromptImprover) — 3 FAIL de suite déclenchent une réécriture par Opus des instructions de l'agent en échec. Candidat enregistré dans PromptStore. Relié à orchestrator.py après `_check_prompt_health`. Sans blocage : indicateur `_prompt_improver_available`.

## Notes liées
- [Agent Mesh](/notes/agent-mesh) — les 18 agents spécialisés auxquels l'orchestrateur envoie les tâches
- [Budget Guard](/notes/budget-guard) — contrôle des coûts
- [Circuit Breaker](/notes/circuit-breaker) — protection contre les pannes
- [Planner](/notes/planner) — découpe les objectifs complexes avant l'envoi
- [Tool Loop](/notes/tool-loop) — exécution d'outils en plusieurs étapes dans les agents
- Claude-Ecosystem/Components/Security/Prompt Injection Sanitizer — étape de sécurité à chaque envoi
- Claude-Ecosystem/Components/Security/Agent Contracts — application des contrats à l'envoi
- Claude-Ecosystem/ARCHITECTURE — l'ensemble des couches autour de ce composant
- Claude-Ecosystem/00 - Claude Ecosystem — page centrale
