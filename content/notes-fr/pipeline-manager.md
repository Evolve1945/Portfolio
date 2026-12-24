> **Un moteur de pipelines, comme du CI/CD,** pour les agents Claude. Définir des enchaînements en plusieurs étapes sous forme de code, les exécuter en voyant tout, attendre des conditions et revenir en arrière en cas d'échec — comme AWS CodePipeline, mais pour des tâches d'IA.

---

## Pipeline sous forme de code (YAML)

```yaml
# pipelines/code-review-pipeline.yaml
name: Full Code Review & Deploy
version: "1.0"
trigger:
 - event: git_push
 branch: main
 - event: manual

env:
 repo: "~\\Documents\\Claude\\Projects\\Ecosystem"
 notify_on_failure: true

stages:
 - name: Security Scan
 agent: security
 parallel: false
 tasks:
 - scan_dependencies
 - check_secrets_exposure
 - audit_permissions
 gate:
 on_failure: stop # hard stop, never skip security
 approval_required: false

 - name: Code Analysis
 agent: architect
 parallel: true # runs in parallel with next stage
 tasks:
 - analyse_architecture
 - check_complexity
 - detect_tech_debt
 gate:
 on_failure: warn_continue

 - name: Testing
 agent: tester
 parallel: true
 tasks:
 - run_unit_tests
 - run_integration_tests
 - measure_coverage
 gate:
 on_failure: stop
 min_coverage: 80

 - name: Documentation
 agent: documenter
 parallel: false
 tasks:
 - update_readme
 - generate_changelog
 - update_obsidian_notes
 gate:
 on_failure: warn_continue

 - name: Deploy
 agent: devops
 parallel: false
 tasks:
 - build_artifact
 - deploy_staging
 - run_smoke_tests
 - promote_production
 gate:
 on_failure: rollback
 approval_required: true # human approval before prod deploy
```

---

## Types de contrôle entre étapes

| Contrôle | Comportement |
|---|---|
| `stop` | Le pipeline s'arrête, une alerte part, plus aucune étape ne se lance |
| `warn_continue` | Avertissement consigné, le pipeline continue |
| `rollback` | L'étape précédente est annulée, le pipeline s'arrête |
| `approval_required` | Pause jusqu'à la confirmation d'une personne dans le tableau de bord |
| `retry` | Étape relancée N fois avant de prévenir |

---

## Déroulement d'un pipeline

```
trigger (git push / manual / schedule)
 │
 ▼
 Load pipeline YAML
 │
 ▼
 Validate stage graph (detect cycles)
 │
 ▼
 ┌─────────────────────────────────┐
 │ Stage Executor │
 │ - Spawn agent for stage │
 │ - Pass stage context + budget │
 │ - Stream events to Dashboard │
 │ - Evaluate gate condition │
 │ - Proceed / Stop / Rollback │
 └─────────────────────────────────┘
 │
 ▼
 Write pipeline result to Obsidian
 Post notification
```

---

## Exécution en parallèle

```
Stage A (sequential)
 │
 ├──────────────────────┐
 ▼ ▼
Stage B (parallel) Stage C (parallel)
 │ │
 └──────────┬───────────┘
 ▼
 Stage D (waits for B + C)
```

---

## Modèles de pipelines intégrés

| Modèle | Objectif |
|---|---|
| `code-review` | Contrôle de sécurité, analyse, documentation |
| `feature-build` | Tests, compilation, déploiement en préproduction |
| `full-release` | Toutes les étapes + approbation d'une personne |
| `hotfix` | Chemin rapide : tests, déploiement (sans documentation) |
| `research` | Recherche web, résumé, enregistrement dans le coffre |
| `architecture-review` | Analyse du dépôt, rédaction d'un ADR, mise à jour d'Obsidian |

---

## Vue Pipelines du tableau de bord (`#pipelines`)

La vue Pipelines du [Dashboard](/notes/dashboard) montre le DAG en direct, à partir de la table `tasks` (étapes regroupées par le champ `pipeline`) et des événements WebSocket `pipeline_event`.

### Liste des pipelines

Chaque ligne montre :
- **Nom du pipeline** (champ `name` du YAML ou groupe de tâches)
- **Badge d'état** : `running` (animé, orange), `success` (vert), `failed` (rouge), `pending` (gris)
- **Dernière exécution** — durée écoulée (par exemple « il y a 3 min »)
- **Nombre d'étapes** — total du pipeline
- **Agent** — type d'agent principal du pipeline

### Visualisation des étapes

Un clic sur un pipeline déplie une suite horizontale d'étapes :

```
[Security Scan] [Code Analysis] [Testing] [Documentation] [Deploy]
 done done ⟳ running ○ pending ○ pending
```

Chaque étape a une couleur :
- **Vert** — terminée avec succès
- **Orange** (animé) — en cours
- **Gris** — en attente (pas encore commencée)
- **Rouge** — échouée

Des flèches (``) séparent les étapes. Les étapes parallèles sont affichées côte à côte.

### Classes CSS

```css
.pipeline-steps /* flex row container for the node sequence */
.pipeline-node /* individual step node — border-radius, status colour */
.pipeline-arrow /* separator between nodes, muted colour */
```

### Événements WebSocket

| Événement | Contenu | Action |
|---|---|---|
| `pipeline_event` | `{pipeline, stage, status, agent}` | Mettre à jour la couleur et le badge de l'étape |
| `task_update` | tâche avec le champ `pipeline` rempli | Regrouper dans le pipeline, mettre à jour les nombres |

---

## Notes liées

- Agent Pool — les étapes sont envoyées au groupe d'agents
- [Observability](/notes/observability) — chaque étape est consignée et tracée
- [Reliability Patterns](/notes/reliability-patterns) — contrôles, nouvelles tentatives, retour en arrière
- [Dashboard](/notes/dashboard) — avancement des pipelines visible en temps réel
