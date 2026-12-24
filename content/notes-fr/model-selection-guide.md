> Quel modèle Claude utiliser pour chaque tâche. Opus coûte 5–8× plus cher que Sonnet : ne l'utiliser que si la complexité de l'architecture le justifie vraiment.

---

## Règle rapide

> Commencer par Sonnet. Passer à Opus seulement quand une décision a 5+ conséquences liées entre elles et qu'une erreur se répercuterait sur tout le reste.

---

## Niveaux de modèles

| Modèle | Idéal pour | Coût relatif |
|---|---|---|
| **Haiku 4.5** | Tâches simples, mécaniques, sans grand enjeu | 1× |
| **Sonnet 4.6** | La plupart des réalisations — consignes claires, méthodes courantes | ~3× |
| **Opus 4.6** | Conception d'architecture, systèmes qui s'améliorent seuls, évaluations complexes | ~8× |

---

## Quel modèle pour quelle tâche

### Utiliser Opus 4.6

| # | Tâche | Raison |
|---|---|---|
| 36 | Système de benchmark et d'évaluation | Il est facile de construire des mesures que l'on peut tromper ou qui mesurent la mauvaise chose |
| 40 | Bibliothèque de compétences + ajout automatique | Généraliser et noter la qualité demande un raisonnement approfondi |
| 89 | Évaluation + boucle de retours | Un modèle juge doit être réglé avec soin pour ne pas être trompé |
| 91 | Classement des niveaux de confiance | Une erreur de classement se répercute sur toute la sécurité |

### Utiliser Sonnet 4.6

| # | Tâche |
|---|---|
| 11 | Relier l'orchestrateur au tableau de bord |
| 12 | Recherche automatique des clés d'API dans .env |
| 13 | Refonte de l'interface du tableau de bord |
| 14 | Base de comparaison des orchestrateurs |
| 15 | Architecture d'un serveur toujours actif |
| 17 | Conversion d'instructions |
| 18 | Registre des profils d'agents |
| 20 | Notifications (Telegram/Discord) |
| 21 | Approbations humaines |
| 22 | Pipeline RAG + ChromaDB |
| 23 | Contrôle du budget |
| 24 | Planification des tâches |
| 25 | Tableau de bord sur mobile |
| 26 | Git pour l'agent coder |
| 27 | Routage entre plusieurs modèles |
| 28 | Interface vocale |
| 30 | Bac à sable pour le code |
| 31 | Watchdog qui répare |
| 32 | Liaison avec Ollama |
| 33 | Résumé hebdomadaire |
| 34 | Requêtes en langage courant |
| 35 | Gestion de plusieurs projets |
| 38 | Découverte automatique d'extensions |
| 39 | Suivi et classement des erreurs |
| 85 | Protection contre les injections |
| 86 | Outils autorisés par agent + contrats |
| 87 | Contrôle des écritures en mémoire + confiance |
| 88 | Isolation des secrets |
| 90 | Versions des instructions |

### Utiliser Haiku 4.5

| # | Tâche | Raison |
|---|---|---|
| 19 | Installation du VPN Tailscale | Étapes de configuration et commandes d'installation |
| 37 | Rappels de renouvellement des clés d'API | Calcul de dates et notifications |

---

## Modèle par défaut de chaque agent

| Type d'agent | Modèle par défaut | Passer à |
|---|---|---|
| orchestrator | Sonnet 4.6 | Opus (planification complexe) |
| architect | Opus 4.6 | — |
| coder | Sonnet 4.6 | Opus (architecture inédite) |
| reviewer | Sonnet 4.6 | — |
| tester | Haiku 4.5 | Sonnet (conception de tests complexes) |
| devops | Sonnet 4.6 | — |
| security | Sonnet 4.6 | Opus (modélisation des menaces) |
| researcher | Sonnet 4.6 | — |
| documenter | Haiku 4.5 | Sonnet (documentation complexe) |
| analyst | Sonnet 4.6 | — |
| vision | Sonnet 4.6 | — |
| memory | Haiku 4.5 | Sonnet (synthèse complexe) |

---

## Notes liées

- [Multi-Model Router](/notes/multi-model-router) — réalisation technique du routage
- [Token Optimization](/notes/token-optimization) — méthodes pour réduire les coûts
- Cost Controls — limites strictes de budget
- Agent Profiles — correspondance entre agents, capacités et tâches
