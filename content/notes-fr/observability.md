> **Une vue complète** de chaque tâche, agent, appel d'outil et token — journaux structurés, traçage distribué et mesures en temps réel. Inspiré d'AWS CloudWatch + X-Ray.

---

## Trois piliers

### 1. Journaux — JSON structuré (à la CloudWatch)

Chaque événement est écrit en JSON structuré dans un fichier de journal tournant :

```json
{
 "timestamp": "2026-04-26T14:32:00.123Z",
 "level": "INFO",
 "event": "tool_call",
 "trace_id": "trace-abc123",
 "span_id": "span-def456",
 "pipeline": "code-review",
 "stage": "Security Scan",
 "agent_id": "security-01",
 "task_id": "task-uuid",
 "tool": "bash",
 "args": {"command": "pip audit"},
 "duration_ms": 340,
 "tokens_in": 180,
 "tokens_out": 95,
 "status": "success"
}
```

Niveaux : `DEBUG` | `INFO` | `WARN` | `ERROR` | `CRITICAL`

---

### 2. Traces — traçage distribué (à la X-Ray)

Chaque pipeline reçoit un `trace_id`. Chaque étape, agent ou appel d'outil est un `span` :

```
trace: code-review-2026-04-26-14h32
│
├── span: Stage[Security Scan] 14:32:00 14:32:08 (8s)
│ ├── span: Agent[security-01] warmup 14:32:00 14:32:01 (1s)
│ ├── span: tool[bash] pip audit 14:32:01 14:32:03 (2s)
│ ├── span: tool[grep] find secrets 14:32:03 14:32:05 (2s)
│ └── span: tool[write] findings.json 14:32:05 14:32:08 (3s)
│
├── span: Stage[Code Analysis] 14:32:08 14:32:22 (14s)
│ └── ...
│
└── span: Stage[Deploy] 14:32:22 14:32:55 (33s)
 └── ...
```

Traces écrites dans `logs/traces/trace-{id}.json` et affichées dans le [Dashboard](/notes/dashboard).

---

### 3. Mesures — indicateurs dans le temps

```python
METRICS = {
 # Performance
 "pipeline_duration_ms": Histogram,
 "stage_duration_ms": Histogram,
 "tool_call_latency_ms": Histogram,

 # Quality
 "pipeline_success_rate": Gauge, # % pipelines completing without error
 "agent_error_rate": Gauge, # errors per agent per hour
 "retry_rate": Counter,

 # Cost
 "tokens_in_total": Counter,
 "tokens_out_total": Counter,
 "cost_usd_total": Counter,
 "cost_per_pipeline": Histogram,

 # Business
 "tasks_completed_per_hour": Gauge,
 "sla_breach_count": Counter,
 "time_saved_estimate_min": Counter, # vs manual baseline
}
```

---

## Stockage des journaux

```
logs/
├── events/
│ ├── 2026-04-26.jsonl append-only structured log
│ └── 2026-04-25.jsonl
├── traces/
│ ├── trace-abc123.json
│ └── trace-def456.json
├── metrics/
│ └── metrics.json rolling 7-day metrics
└── errors/
 └── errors.jsonl error-only log for fast triage
```

---

## Règles d'alerte

| Mesure | Seuil | Action |
|---|---|---|
| Échec d'un pipeline | Tous | Notification sur l'ordinateur + note d'incident Obsidian |
| Taux d'erreur d'un agent | >20% en 5 min | Marquer l'agent comme défaillant, prévenir l'orchestrateur |
| Coût en tokens | >$0.50 en 1 heure | Avertir l'utilisateur, activer une compression forte |
| SLA non respecté | Tâche >2x la durée prévue | Prévenir l'utilisateur |
| Espace disque (journaux) | >1GB | Rotation automatique, compression des anciens journaux |

---

## Interface de requête (à la CloudWatch Insights)

```python
# Query logs programmatically
results = log_query(
 filter="level=ERROR AND pipeline=code-review",
 time_range="last_24h",
 fields=["timestamp", "agent_id", "tool", "error_message"],
 limit=50
)
```

Aussi consultable depuis Claude avec l'outil MCP `query_logs`.

---

## Notes liées

- [Dashboard](/notes/dashboard) — mesures et traces affichées ici
- Business Intelligence — coût et retour sur investissement calculés à partir des mesures
- Agent Pool — mesures de santé par agent
- [Reliability Patterns](/notes/reliability-patterns) — les alertes déclenchent des réactions
