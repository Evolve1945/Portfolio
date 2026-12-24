> Lance des tâches récurrentes, à la manière de cron — tâches de l'orchestrateur et pipelines DAG, automatiquement.
> Réalisé dans la tâche 24 — `orchestrator/scheduler/`.

---

## Design

| Réglage | Valeur |
|---|---|
| Formats d'horaire | Cron (5 champs) + intervalles en clair (`every monday at 9am`, `every 30m`) |
| Stockage | SQLite — `logs/scheduler/jobs.db` |
| Tâches manquées | Lancées tout de suite au redémarrage (si les ressources le permettent) |
| Tâches simultanées | `SCHED_MAX_CONCURRENT` (3 par défaut) |
| Contrôle des ressources | Processeur / RAM / VRAM — la tâche est sautée si un seuil est dépassé |
| Notifications | Discord + Telegram au lancement, à la fin et en cas d'échec |
| Demandes d'approbation | Même approbation humaine que pour les tâches manuelles |
| Compatible DAG | Facultatif — `dag_pipeline: true` par tâche |
| Tâches prédéfinies | Rapport de coût hebdomadaire · Contrôle de santé horaire · Résumé de recherche quotidien |

---

## Seuils de ressources (variables d'environnement)

| Variable | Par défaut | Effet |
|---|---|---|
| `SCHED_CPU_MAX_PCT` | 80 | Sauter la tâche si le processeur dépasse cette valeur |
| `SCHED_RAM_MAX_PCT` | 85 | Sauter la tâche si la RAM dépasse cette valeur |
| `SCHED_VRAM_MAX_PCT` | 90 | Sauter la tâche si la VRAM dépasse cette valeur |
| `SCHED_MAX_CONCURRENT` | 3 | Nombre maximal de tâches planifiées simultanées |

---

## Formats d'horaire acceptés

```
# Cron (5 fields)
0 9 * * 1 Every Monday at 9am
0 */2 * * * Every 2 hours
*/15 * * * * Every 15 minutes

# Human intervals
every 30m Every 30 minutes
every 2h Every 2 hours
every day Daily (midnight)
daily at 9am Daily at 9:00
every monday at 8am Weekly Monday at 8:00
hourly Every hour
```

---

## Contrôle

| Interface | Commandes |
|---|---|
| Discord | `/schedule list\|add\|toggle\|delete\|run` |
| Tableau de bord | Vue Schedules — tableau, formulaire d'ajout, boutons |
| Fichier de configuration | `schedules.yaml` à la racine du projet — chargé au premier démarrage |
| API REST | `GET/POST /schedules`, `POST /schedules/{id}/toggle\|run`, `DELETE /schedules/{id}` |

---

## Tâches prédéfinies (désactivées par défaut)

Définies dans `schedules.yaml` à la racine du projet. Toutes sont copiées dans la base SQLite au premier démarrage si elle est vide. Toutes sont désactivées par défaut.

| Nom de la tâche | Schedule | Agent | Objectif |
|---|---|---|---|
| Résumé hebdomadaire | every monday at 8am | analyst | Synthèse rédigée par un modèle (à part du résumé statistique automatique) |
| Rapport de coût hebdomadaire | every monday at 8am | analyst | Consommation de tokens, coût par agent, rythme de dépense |
| Contrôle de santé horaire | every 1h | devops | Composants joignables, examen du journal d'erreurs |
| Résumé de recherche quotidien | daily at 7am | researcher | Actualité de l'IA, nouveaux serveurs MCP, nouveautés d'Anthropic |

Pour en activer une, mettre `enabled: true` dans `schedules.yaml`.

### Champs d'une tâche dans schedules.yaml

```yaml
jobs:
 - name: "Job name" # display name in UI
 schedule: "cron or human" # cron string or human-readable interval
 agent_type: analyst # which agent type handles the task
 priority: NORMAL # LOW / NORMAL / HIGH / CRITICAL
 instruction: > # multi-line text instruction for the agent
 ...
 enabled: false # true to activate on next restart
```

---

## Remarque : Weekly Briefing et résumé planifié

Le résumé statistique automatique du lundi à 08:00 UTC sur Telegram (tâche 33) est lancé par un thread interne (`_weekly_briefing_monitor`) dans `orchestrator.py`, indépendant de ce planificateur. Il n'apparaît pas dans la liste des tâches.

L'entrée « Weekly Briefing » de `schedules.yaml` est un rapport supplémentaire et facultatif, rédigé par un modèle, qui peut accompagner le résumé statistique. Ce sont deux fonctions distinctes.

---

## Notes liées

- [Orchestration](/notes/orchestration) — reçoit les tâches envoyées par le planificateur
- Features/Implemented/Weekly Briefing — la tâche planifiée la plus visible (lancée indépendamment)
- [Telegram](/notes/telegram-integration) — alertes Telegram à la fin ou à l'échec d'une tâche
- [Architecture Decision Records](/notes/architecture-decision-records) — ADR-001 (SQLite pour les tâches)

### [--] Recherche de compétences
- **Heure :** 2026-07-20 14:37
- **Tâche planifiée :** `bd67fe4a` **Tâche :** `0f23ed5b`
- **Horaire :** `0 9 * * 0` **Agent :** `researcher`
- **État :** lancée

### [--] Recherche de connaissances
- **Heure :** 2026-07-20 14:37
- **Tâche planifiée :** `a628dcb8` **Tâche :** `e646d75f`
- **Horaire :** `daily at 6am` **Agent :** `analyst`
- **État :** lancée
