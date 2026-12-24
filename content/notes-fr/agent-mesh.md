## De quoi s'agit-il
L'Agent Mesh est un réseau de 18 agents IA spécialisés, chacun tournant comme son propre serveur sur un port dédié (ports 8770 à 8787). Chaque agent a un rôle précis et des instructions système adaptées à ce rôle. Au lieu d'une seule IA qui essaie de tout faire, l'écosystème confie chaque tâche à l'agent le plus adapté.

## Liste des agents

| Port | Agent | Modèle | Catégorie | Rôle |
|---|---|---|---|---|
| 8770 | architect | Sonnet | développement | Conception de systèmes, ADR, analyse des compromis |
| 8771 | coder | Sonnet | développement | Code de production, corrections de bugs, refactorisation |
| 8772 | reviewer | Sonnet | développement | Revue de code, audit de sécurité, contrôles qualité |
| 8773 | tester | Sonnet | développement | Suites de tests, couverture, cas limites |
| 8774 | devops | Sonnet | opérations | CI/CD, Docker, infrastructure sous forme de code |
| 8775 | security | Sonnet | opérations | Recherche de vulnérabilités, OWASP, secrets |
| 8776 | researcher | Haiku | renseignement | Recherche web, synthèse, résultats avec sources |
| 8777 | documenter | Haiku | renseignement | Documentation technique, docstrings, fichiers README |
| 8778 | analyst | Haiku | renseignement | Analyse de données, SQL, mesures, lecture des journaux |
| 8779 | vision | Sonnet | multimodal | Capture d'écran, détection d'éléments d'interface |
| 8780 | memory | Haiku | multimodal | Lecture et écriture du coffre Obsidian, notes de session |
| 8781 | writer | Haiku | contenu | Articles, rapports, e-mails, journaux de modifications |
| 8782 | summarizer | Haiku | contenu | Condenser de longs contenus, extraire les points clés |
| 8783 | designer | Sonnet | développement | Maquettes UI/UX, accessibilité, systèmes de design |
| 8784 | executor | Sonnet | orchestration | Commandes shell, scripts, automatisation en ligne de commande |
| 8785 | monitor | Haiku | opérations | Santé du système, détection d'anomalies, alertes |
| 8786 | planner | Sonnet | orchestration | Découpage des objectifs, plans sous forme de DAG |
| 8787 | scheduler | Haiku | orchestration | Expressions cron, gestion des tâches récurrentes |

## Catégories d'agents

| Catégorie | Agents |
|---|---|
| orchestration | orchestrator, planner, scheduler, executor |
| développement | architect, coder, reviewer, tester, designer |
| opérations | devops, security, monitor |
| renseignement | researcher, analyst, documenter |
| contenu | writer, summarizer |
| multimodal | vision, memory |

## Pourquoi c'est important
Un modèle d'IA généraliste est moins efficace qu'un modèle spécialisé avec les bonnes instructions, les bons outils et les bonnes limites pour son travail. En répartissant le travail entre 18 agents, l'écosystème produit de meilleurs résultats, garde des frontières de sécurité plus nettes (chaque agent n'a accès qu'aux outils prévus par son contrat) et passe mieux à l'échelle : plusieurs agents travaillent en parallèle. Si un agent tombe, les autres continuent.

## Comment ça marche
Chaque agent tourne comme un petit serveur web FastAPI. Quand l'orchestrateur décide qu'une tâche revient à un agent, il envoie une requête HTTP à son port. Le serveur de l'agent reçoit la tâche, vérifie son contrat (outils autorisés, budget de tokens, droits sur la mémoire), consulte si besoin le pipeline RAG pour le contexte passé, puis appelle le modèle d'IA avec des instructions spécialisées.

Toutes les instructions système sont à un seul endroit : `orchestrator/agents/prompts.py`. L'orchestrateur et les serveurs d'agents les importent de là : aucune copie ne peut diverger.

Le MeshClient envoie les tâches à plusieurs agents en parallèle. Chaque agent fait respecter son contrat à l'adresse `/run` ; les infractions vont directement dans la file des tâches échouées.

## État actuel
[construit] Les 23 agents sont définis et branchés. Les instructions système sont centralisées dans `agents/prompts.py`. Chaque agent a un contrat JSON (v1.1) vérifié à l'envoi et à l'adresse `/run`. Le contrôle bash_denylist a été ajouté à enforcer.py : les commandes dangereuses sont bloquées avant l'exécution.

## Fichiers clés
- `orchestrator/mesh/agent_server.py` — serveur FastAPI de chaque agent (`/run`, `/run/async`, `/health`, `/metrics`)
- `orchestrator/mesh/mesh_client.py` — client HTTP utilisé par l'orchestrateur pour répartir les tâches
- `orchestrator/mesh/agents.yaml` — port, modèle, délai et nombre de workers par agent (référence)
- `orchestrator/agents/prompts.py` — source unique des instructions système de tous les agents (tâche 110)
- `orchestrator/contracts/definitions/*.json` — 19 fichiers de contrat, un par agent

## Notes liées
- [Orchestrator](/notes/orchestrator) — envoie les tâches au réseau
- Security/Agent Contracts — définit ce que chaque agent a le droit de faire
- [Tool Loop](/notes/tool-loop) — permet aux agents d'utiliser des outils sur plusieurs étapes
- [Circuit Breaker](/notes/circuit-breaker) — suspend les agents qui échouent à répétition
