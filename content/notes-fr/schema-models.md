> Des modèles typés Pydantic v2 pour chaque objet qui passe d'un module à l'autre dans l'orchestrateur. Remplacent les dictionnaires implicites par des classes vérifiées et faciles à enregistrer.

---

## Pourquoi cela existe

Avant la tâche 103, les données circulaient entre les modules sous forme de simples dictionnaires Python, sans contrôle de type ni vérification. Un champ manquant ne se voyait que par une `KeyError` au fond d'un appel d'agent, pas là où l'objet était créé. Cette couche ajoute un contrat typé à chaque frontière : si l'on passe une `Task` mal formée à l'exécuteur, on obtient tout de suite une `ValidationError` qui dit clairement quel champ est faux.

---

## Ce qui est défini

Tous les modèles sont dans `orchestrator/schemas/models.py`.

### Énumérations

| Énumération | Valeurs |
|---|---|
| `TaskStatus` | `pending`, `approval_pending`, `running`, `completed`, `failed`, `cancelled`, `gated`, `rejected` |
| `TaskPriority` | `LOW`, `NORMAL`, `HIGH`, `CRITICAL` |
| `AgentType` | `orchestrator`, `architect`, `coder`, `reviewer`, `tester`, `devops`, `security`, `documenter`, `researcher`, `analyst`, `vision`, `memory` |
| `TrustLevel` | `INTERNAL`, `EXTERNAL`, `UNKNOWN` |
| `CircuitState` | `closed`, `open`, `half_open` |
| `EvalOutcome` | `PASS`, `WARN`, `FAIL` |

Toutes héritent de `(str, Enum)` : elles deviennent de simples textes en JSON, sans encodeur particulier.

### Modèle Task

```python
class Task(BaseModel):
 task_id: str # UUID v4
 name: str
 instruction: str
 agent_type: AgentType
 priority: TaskPriority = TaskPriority.NORMAL
 status: TaskStatus = TaskStatus.PENDING
 trust_level: TrustLevel = TrustLevel.INTERNAL
 token_budget: int = 4096
 max_retries: int = 2
 created_at: str # ISO-8601
 metadata: dict = {}
```

### Modèle TaskResult

```python
class TaskResult(BaseModel):
 task_id: str
 agent_type: AgentType
 status: TaskStatus
 output: Optional[str]
 model_used: str
 tokens_in: int
 tokens_out: int
 cost_usd: float
 duration_s: float
 trust_out: TrustLevel
 error: Optional[str]
```

### Les modèles AgentInfo, EvalScore, BudgetEntry et ScheduledJob sont aussi définis.

---

## Fonctions de passage

Pour éviter de réécrire tout le code, deux fonctions permettent au code existant, basé sur des dataclasses, de produire des objets typés :

```python
task_schema_from_dataclass(old_task_dc) -> Task
agent_schema_from_dataclass(old_agent_dc) -> AgentInfo
```

---

## Fichier clé

`orchestrator/schemas/models.py`

Demande `pydantic >= 2.0.0`. L'import lève une `ImportError` claire si pydantic manque, au lieu d'échouer en silence.

---

## Principes de conception

1. Tous les champs `datetime` sont stockés en texte ISO-8601, comme dans les journaux JSONL existants, ce qui évite une migration en deux temps
2. Énumérations en `(str, Enum)` — conversion en JSON sans coût
3. `model_dump()` fourni par Pydantic — plus de méthodes `_to_dict()` écrites à la main
4. Les vérifications appliquent les règles à la frontière (par exemple `token_budget` doit être >= 1)
5. Compatible avec Python 3.9+ — sans la syntaxe d'union de 3.10

---

## Notes liées

- [Orchestration](/notes/orchestration) — principal utilisateur de ces modèles
- [Task DAG](/notes/task-dependency-dag) — DAGExecutor accepte PipelineDef et PipelineTaskDef
- [HTTP Agent Mesh](/notes/http-agent-mesh) — TaskResult est le format de réponse de `/run`
- [Architecture Decision Records](/notes/architecture-decision-records) — tâche 103 dans Project Progress
