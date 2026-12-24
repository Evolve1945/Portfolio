> **Orchestration de pipelines.** Définir des enchaînements dont les tâches dépendent les unes des autres, tournent en parallèle quand c'est possible et transmettent automatiquement leurs résultats.

---

## Comment ça marche

```
Pipeline definition (YAML or JSON)
 │
 ▼
 Loader + Validator
 - parse tasks
 - check all depends_on refs exist
 - DFS cycle detection
 │
 ▼
 DAGExecutor
 - find ready tasks (no pending deps)
 - submit all ready tasks in parallel
 - on completion inject output find newly ready tasks
 - on failure cancel all downstream tasks
 │
 ▼
 Each task runs through the existing orchestrator
 (multi-model router, retry logic, RAG context, dashboard sync)
```

---

## Exemple d'exécution

```
research_and_write pipeline:

 research_web ──┐
 ├──▶ analyze ──▶ write_report
 research_ctx ──┘

Step 1: research_web + research_ctx run IN PARALLEL
Step 2: analyze runs once both complete (gets both outputs injected)
Step 3: write_report runs once analyze completes
```

---

## Définir un pipeline

### YAML (à déposer dans `orchestrator/pipelines/`)

```yaml
name: my_pipeline
description: Optional description

tasks:
 - id: first_task
 name: Research the topic
 agent: researcher
 instruction: "Find information about X"
 priority: HIGH # CRITICAL / HIGH / NORMAL / BACKGROUND
 token_budget: 4000 # max tokens for this task
 timeout_s: 120
 max_retries: 2

 - id: second_task
 name: Write the report
 agent: documenter
 depends_on: [first_task] # waits for first_task to complete
 instruction: "Write a report based on the research"
```

### JSON par l'API

```bash
curl -X POST http://localhost:8765/pipeline \
 -H "Content-Type: application/json" \
 -d '{
 "name": "quick_research",
 "tasks": [
 {"id": "A", "agent": "researcher", "instruction": "Research X"},
 {"id": "B", "agent": "documenter", "depends_on": ["A"],
 "instruction": "Write report from research"}
 ]
 }'
```

---

## Adresses de l'API

| Méthode | Adresse | Description |
|---|---|---|
| `POST` | `/pipeline` | Envoyer un pipeline en JSON |
| `POST` | `/pipeline/yaml?filename=name` | Lancer un pipeline YAML déjà enregistré |
| `GET` | `/pipelines` | Lister toutes les exécutions |
| `GET` | `/pipelines/{id}` | Obtenir l'état complet d'une exécution |
| `GET` | `/pipelines/list/yaml` | Lister les pipelines YAML disponibles |

---

## Pipelines intégrés

| Fichier | Description |
|---|---|
| `research_and_write.yaml` | Recherche web et mémoire en parallèle, synthèse, rapport |
| `code_review_pipeline.yaml` | Contrôles de sécurité, qualité et tests en parallèle, verdict unique |

---

## Transmission des résultats

Quand la tâche B dépend de la tâche A, la consigne de B reçoit automatiquement le résultat de A :

```
B's instruction:
 "Write a report based on the research"

 --- OUTPUT FROM 'Web Research' ---
 [A's full output text appended here]
```

S'il y a plusieurs dépendances, leurs résultats sont ajoutés dans l'ordre.

---

## En cas d'échec

```
 A ──▶ B ──▶ D
 
 C ──▶ E

If B fails:
 - D CANCELLED
 - C CANCELLED (depends on B)
 - E CANCELLED (depends on C)
 - A already COMPLETED, unaffected
 - Pipeline status FAILED
 - Dashboard event: pipeline_task_failed + pipeline_complete (status=failed)
```

---

## Organisation des fichiers

```
orchestrator/
├── dag/
│ ├── __init__.py
│ ├── models.py — PipelineDef, PipelineRun, PipelineTaskRun
│ ├── loader.py — load_yaml(), load_json(), cycle detection
│ └── executor.py — DAGExecutor (parallel scheduling)
└── pipelines/
 ├── research_and_write.yaml
 └── code_review_pipeline.yaml
```

---

## Notes liées

- [Orchestration](/notes/orchestration)
