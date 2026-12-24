> Une comparaison des principaux outils multi-agents avec notre écosystème, pour trouver les manques, reprendre de bonnes idées et justifier les choix de conception.

---

## Outils comparés

| # | Outil | Responsable | Modèle | Principe |
|---|---|---|---|---|
| 1 | **LangGraph** | LangChain | Tous | Graphe / machine à états |
| 2 | **CrewAI** | CrewAI Inc | Tous | Équipe avec des rôles |
| 3 | **Microsoft Agent Framework (MAF)** | Microsoft | Tous | Graphe + environnement d'entreprise |
| 4 | **OpenAI Agents SDK** | OpenAI | Famille GPT | Passage de relais / outils d'abord |
| 5 | **Google ADK** | Google | Gemini | Multimodal / natif du cloud |
| 6 | **Anthropic Agent SDK** | Anthropic | Claude | Usage d'outils / MCP d'abord |
| 7 | **Pydantic AI** | Pydantic | Tous | Typage strict / capacités combinables |
| 8 | **AutoGen v0.4** | Microsoft | Tous | Asynchrone par événements / modèle d'acteurs |
| 9 | **claude-code-by-agents** | baryhuang | Claude Code | @mention / réseau HTTP |
| 10 | **claude-code-agents-orchestra** | 0ldh | Claude Code | Chef d'orchestre + interprètes |

---

## Tableau des fonctions

### 1. Orchestration

| Fonction | LangGraph | CrewAI | MAF | OpenAI SDK | Google ADK | Anthropic SDK | Pydantic AI | AutoGen v0.4 | baryhuang | orchestra | **Le nôtre** |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Pipeline séquentiel | | | | | | | | | | | Construit |
| Exécution en parallèle | | | | | | | | asynchrone | | | Construit |
| Routage conditionnel | liens | | | relais | | | | | manuel | | Construit |
| DAG / graphe de dépendances | | | | | | | | acteurs | | | Construit — tâche 29 |
| Sous-graphes / agents imbriqués | | | | | | | | | | | manque |
| Disjoncteur | | | | | | | | | | | Construit |
| File par priorité | | | | | | | | | | | Construit |
| File des tâches échouées | | | | | | | | | | | Construit |
| Agents par rôle | | natif | | | | | capacités | | | | Tâche 18 (en attente) |
| Chef d'orchestre + interprètes | | gestionnaire | | | | | | | @mention | natif | informel |

### 2. Mémoire et état

| Fonction | LangGraph | CrewAI | MAF | OpenAI SDK | Google ADK | Anthropic SDK | Pydantic AI | AutoGen v0.4 | baryhuang | orchestra | **Le nôtre** |
|---|---|---|---|---|---|---|---|---|---|---|---|
| État partagé typé | TypedDict | | session | | | | natif | gestion d'état | | | manque |
| Points de sauvegarde | intégré | | | | | | | enregistrement | | | manque T45 |
| Retour dans le temps / relecture | | | | | | | | | | | manque T45 |
| Mémoire à court terme | | | | fils | | | | | | | Obsidian |
| Mémoire à long terme | stockage | | SK | vecteurs | | | | | | | Construit — tâche 22 |
| Mémoire des entités | | | | | | | | | | | Tâche 46 |
| Recherche vectorielle / RAG | | | | | | | via capacités | | | | Construit — tâche 22 |
| Conservation entre sessions | | | | | | | | | | | Obsidian |
| État géré par des réducteurs | | | | | | | Pydantic | | | | manque |

### 3. Communication entre agents

| Fonction | LangGraph | CrewAI | MAF | OpenAI SDK | Google ADK | Anthropic SDK | Pydantic AI | AutoGen v0.4 | baryhuang | orchestra | **Le nôtre** |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Directe d'agent à agent | | | | relais | | | | | @mention | | via orch. |
| Messages par événements | | Flows | asynchrone | | | | | natif | | | manque T29 |
| Diffusion / pub-sub | | | | | | | | | | | manque |
| Découverte d'outils MCP | | | | | | natif | intégré | | | | Construit |
| Réseau HTTP (plusieurs machines) | | | | | | | | multi-processus | natif | | Construit — tâche 47 |
| Approbations humaines | | | | | | | intégré | | | | Construit — tâche 21 |

### 4. Observation et coût

| Fonction | LangGraph | CrewAI | MAF | OpenAI SDK | Google ADK | Anthropic SDK | Pydantic AI | AutoGen v0.4 | baryhuang | orchestra | **Le nôtre** |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Traces en temps réel | LangSmith | intégré | télémétrie | | | | Logfire | observable | | | Tableau de bord |
| Suivi des tokens et des coûts | | | | | | | | | | | partiel |
| Limites de budget | | | | | | | | | | | Construit — tâche 23 |
| Envoi en direct par WebSocket | | | | | | | | | | | Construit |
| Classement des erreurs | | | | | | | nouvel essai | | | | Tâche 39 |
| Évaluation des agents | LangSmith | entraînement | | | | | | | | | Tâche 36 |
| Watchdog qui répare | | | | | | | | | | | Construit — tâche 31 |
| Modèles de secours | | | | GPT seulement | Gemini seulement | Claude seulement | tout modèle | | | | Construit — tâche 27 |

### 5. Gestion des tokens et du contexte

| Fonction | LangGraph | CrewAI | MAF | OpenAI SDK | Google ADK | Anthropic SDK | Pydantic AI | AutoGen v0.4 | baryhuang | orchestra | **Le nôtre** |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Réduction ou résumé du contexte | MessagesState | compression | | fils | 2M ctx | 200k ctx | manuel | intégré | | | manque |
| Résultats partiels en continu | | | | | | | | | | | manque |
| Connaissance de la fenêtre de contexte | | | | | 2M | 200k | | | | | manque |
| Cache des instructions | | | | | | cache | | | | | manque |
| Tokens par tâche | | | | | | | | | | | partiel |
| Compression du contexte par le RAG | | | | | | | | | | | Construit — tâche 22 |

---

## Ce que nous sommes seuls à avoir

Ce qu'aucun autre outil n'a et que nous avons construit ou construisons :

| Capacité | État | Remarques |
|---|---|---|
| Disjoncteur | Construit | Nouvel essai automatique, puis alerte en cas d'échec |
| File par priorité | Construit | Routage par priorité entre 12 types d'agents |
| File des tâches échouées | Construit | Les tâches échouées sont gardées et peuvent être relues |
| Tableau de bord WebSocket en temps réel | Construit | Interface « verre liquide » à 12 vues, qu'aucun concurrent ne propose |
| Graphe de connaissances Obsidian | Construit | L'architecture se documente elle-même dans un coffre vivant |
| Clé d'API, puis activation automatique | Construit | Ajouter une clé à .env active la compétence |
| Vision (Apollo+Moonlight) | Construit | Écran en continu : voir et agir sur le bureau |
| Approbations humaines | Construit — tâche 21 | Approuver ou rejeter sur Telegram/Discord |
| Limites strictes de coût | Construit — tâche 23 | Arrêt d'urgence si le budget est dépassé |
| Watchdog qui répare | Construit — tâche 31 | Relance automatique des services tombés |

---

## Manques repérés et ajoutés à la liste

| Manque | Priorité | Source | Tâche associée |
|---|---|---|---|
| Schéma d'état partagé typé (TypedDict + réducteurs) | Élevée | LangGraph, Pydantic AI | Tâche 29 (à étendre) |
| Points de sauvegarde + relecture d'une tâche | Moyenne | LangGraph, AutoGen v0.4 | Tâche 45 |
| Mémoire des entités | Moyenne | CrewAI | Tâche 46 |
| Messages entre agents par événements | Élevée | CrewAI Flows, MAF, AutoGen v0.4 | Tâche 29 (à étendre) |
| Réseau d'agents HTTP (plusieurs machines) | Élevée | baryhuang, AutoGen v0.4 | Tâche 47 |
| Agents en sous-graphes imbriqués | Moyenne | LangGraph, MAF | À prévoir dans la tâche 18 |
| Évaluation des agents | Moyenne | LangGraph, CrewAI | Tâche 36 |
| Réduction ou résumé du contexte | Élevée | Tous les grands outils | Tâche 22 (à étendre) |
| Résultats partiels en continu | Moyenne | Tous les grands outils | à prévoir dans la tâche 29 |
| Cache des instructions | Moyenne | SDK d'OpenAI, Google et Anthropic | à prévoir dans la tâche 22 |

---

## Idées à reprendre

### De LangGraph
- **État géré par des réducteurs** : chaque changement d'état est une fonction pure, ce qui évite les conflits entre agents parallèles. À appliquer à l'état partagé de notre orchestrateur.
- **Points de sauvegarde** : enregistrer l'état avant chaque étape et reprendre une tâche échouée au dernier point. Complète notre file d'échecs.
- **Réduction de MessagesState** : gestion automatique du contexte, en coupant ou en résumant à l'approche de la limite. Essentiel pour les tâches longues.

### De CrewAI
- **Rôle + objectif + histoire par agent** : à adopter dans nos profils (tâche 18), pour que le modèle sache mieux qui l'agent est censé être.
- **Mémoire des entités** : une base de noms (« entreprise d'Evo = X », « serveur visé = Y ») que tout agent peut lire et écrire. Dossier entities/ d'Obsidian.

### D'AutoGen v0.4
- **Modèle d'acteurs asynchrone** : les agents échangent des messages sans s'attendre. Permet de passer à plusieurs processus et machines. Modèle pour la tâche 47.
- **Enregistrement** : les agents écrivent leur état complet sur disque. Complète notre manque de points de sauvegarde (tâche 45).

### De Pydantic AI
- **Vérification des entrées et sorties d'outils** : chaque appel est vérifié par un schéma Pydantic, et les erreurs reviennent au modèle pour un nouvel essai. À appliquer à nos outils.
- **Approbation d'outils par une personne** : marquer certains outils comme soumis à approbation. Directement applicable à la tâche 21.
- **Liaison avec Logfire** : une observation structurée, liée aux types de Pydantic. À envisager pour la tâche 39 (suivi des erreurs).

### De Microsoft Agent Framework
- **Chaîne d'intergiciels** : des actions avant et après chaque appel d'agent, pour l'authentification, les journaux et le coût. Un bon point d'entrée pour les tâches 23 et 39.

### De baryhuang/claude-code-by-agents
- **Envoi par @mention** : une façon naturelle de s'adresser à un agent précis dans Discord. À réaliser dans la tâche 13.5.
- **Réseau HTTP** : chaque agent a son port et l'orchestrateur répartit par HTTP. Permet vraiment plusieurs machines (tâche 47).

### De 0ldh/claude-code-agents-orchestra
- **Chef d'orchestre** : un agent consacré uniquement à planifier et déléguer, jamais à exécuter. Notre orchestrateur mélange les deux : isoler la planification dans son propre type d'agent.

---

## Quand choisir un concurrent plutôt que le nôtre ?

| Situation | Meilleur choix | Pourquoi |
|---|---|---|
| Besoin de remonter dans le temps pour déboguer **dès aujourd'hui** | LangGraph | Les points de sauvegarde y sont construits et stables ; notre tâche 45 est encore en attente |
| Équipe qui utilise déjà uniquement GPT-4 | OpenAI Agents SDK | Fils et base vectorielle intégrés, rien à brancher |
| Équipe .NET en entreprise | MAF | Python + .NET, authentification d'entreprise |
| Typage strict sur chaque outil | Pydantic AI | La vérification par Pydantic est sa raison d'être |
| Besoin d'une vraie montée en charge asynchrone sur plusieurs processus | AutoGen v0.4 | Modèle d'acteurs éprouvé en production à l'échelle de Microsoft |
| Gemini et le multimodal au cœur du projet | Google ADK | Liaison étroite avec Gemini, fenêtre de 2M de tokens |

Nos points forts : tableau de bord en temps réel, vision, file d'échecs, disjoncteur, mémoire Obsidian, branchement natif par MCP et ensemble autonome, jusqu'au matériel.

---

## Sources

- [Présentation de LangGraph](https://docs.langchain.com/oss/python/langgraph/overview)
- [Les meilleurs outils multi-agents en 2026](https://gurusup.com/blog/best-multi-agent-frameworks-2026)
- [Documentation de CrewAI](https://docs.crewai.com/en/introduction)
- [Documentation de Pydantic AI](https://ai.pydantic.dev/)
- [Pydantic AI sur GitHub](https://github.com/pydantic/pydantic-ai)
- [Annonce d'AutoGen v0.4](https://devblogs.microsoft.com/autogen/autogen-reimagined-launching-autogen-0-4/)
- [AutoGen v0.4, Microsoft Research](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/)
- [baryhuang/claude-code-by-agents](https://github.com/baryhuang/claude-code-by-agents)
- [0ldh/claude-code-agents-orchestra](https://github.com/0ldh/claude-code-agents-orchestra)

---

*Manques ajoutés à la liste : tâches 45–47 (session précédente) + gestion du contexte prévue pour les tâches 22 et 29*
*Vue associée du tableau de bord : `dashboard/comparison.html`*
