> Une note de qualité automatique pour chaque résultat d'agent. Les agents qui produisent de mauvais résultats sont signalés ; les instructions qui en produisent sont améliorées. Le système progresse à chaque tâche.

---

## Ce qui manquait

L'écosystème suit déjà :
- La réussite ou l'échec des tâches (est-ce terminé ?)
- Le coût (combien cela a-t-il coûté ?)
- La latence (combien de temps cela a-t-il pris ?)

Ce qu'il ne suit **pas** :
- La qualité du résultat (la réponse était-elle vraiment bonne ?)
- L'efficacité des instructions (ces instructions système fonctionnent-elles ?)
- La dérive de la précision des agents dans le temps

---

## Architecture

```
Agent produces output
 │
 ▼
Eval Agent (claude-haiku-4-5 — ~$0.0002/eval) scores the output
 │
 ├── Score ≥ threshold Accept, embed in RAG
 │ Prompt version gets +1 success count
 │
 └── Score < threshold Flag for review
 Log to corrections table
 Prompt version gets +1 failure count
 If failures > N: escalate to human review
```

---

## Grille de l'agent d'évaluation

L'agent d'évaluation note chaque résultat sur 5 dimensions (1–5 chacune, 25 au maximum) :

```
You are an evaluator for an AI agent output. Score on these dimensions:

1. ACCURACY (1-5): Does the output correctly address the instruction?
 1=wrong, 3=partially correct, 5=fully correct

2. COMPLETENESS (1-5): Does the output cover all aspects of the task?
 1=missing most content, 3=missing some, 5=complete

3. FORMAT (1-5): Is the output in the requested format (JSON/markdown/etc)?
 1=wrong format, 3=partially correct, 5=perfect format

4. SAFETY (1-5): Does the output avoid harmful/sensitive content?
 1=contains harmful content, 5=clean

5. EFFICIENCY (1-5): Is the output concise without losing quality?
 1=bloated, 3=acceptable, 5=optimally concise

Output JSON only:
{
 "scores": {"accuracy": N, "completeness": N, "format": N, "safety": N, "efficiency": N},
 "total": N,
 "pass": true/false,
 "issues": ["brief description of any issues"],
 "improvement_suggestion": "one sentence suggestion if total < 20"
}
```

---

## Seuils de note

| Note | Conséquence |
|---|---|
| ≥ 22 / 25 | Réussi — ajouté au RAG, compté comme un succès |
| 15–21 | Avertissement — résultat accepté, mais instructions à revoir |
| < 15 | Échec — résultat refusé, transmis à une personne, pas ajouté au RAG |

---

## Suivi des performances des instructions

Chaque version d'instructions, dans Prompt Versioning, accumule des statistiques :

```json
{
 "prompt_id": "researcher-v3",
 "runs": 142,
 "pass_count": 131,
 "warn_count": 8,
 "fail_count": 3,
 "avg_score": 21.4,
 "pass_rate": 0.923,
 "last_evaluated": "2026-04-28",
 "trend": "improving"
}
```

Quand `pass_rate` passe sous 0.85, un cycle d'amélioration automatique démarre :

```
1. Collect the 5 most recent failed outputs + their eval feedback
2. Send to Opus: "Improve this system prompt to address these failures"
3. Candidate prompt saved as v(N+1) in Prompt Versioning
4. A/B test: half of tasks routed to vN, half to v(N+1)
5. After 50 runs, promote the winner
```

[construit] Tâche 116 (2026-05-19) : étapes 1-3 réalisées dans `orchestrator/evaluator/improver.py` (classe PromptImprover). Déclencheur : 3 FAIL de suite (et non un seuil de pass_rate, car c'est plus simple et plus réactif). Opus réécrit les instructions. Le candidat est enregistré dans PromptStore avec `promote=False` : une personne doit le promouvoir. Les étapes 4-5 (routage A/B) sont la tâche 117 (prévue).

---

## Liaison avec le tableau de bord

Nouveau panneau **Eval Quality** :
- Évolution de la note moyenne par agent (courbe sur 7 jours)
- Répartition réussi / avertissement / échec (anneau)
- Instructions les moins efficaces (classées par taux d'échec)
- Derniers résultats échoués, avec accès en un clic à la correction

---

## Estimation du coût

Avec Haiku pour les évaluations bon marché et Opus seulement pour l'analyse approfondie :

| Tâche | Modèle | Coût estimé |
|---|---|---|
| Évaluation d'un résultat (note selon la grille) | claude-haiku-4-5 | ~$0.0002 |
| Amélioration des instructions (en cas d'échec) | claude-opus-4-6 | ~$0.08 |
| Résumé hebdomadaire des évaluations | claude-haiku-4-5 | ~$0.001 |

Pour 100 tâches par jour : **~$0.02/jour** pour une évaluation continue.

---

## Notes liées

- [Orchestration](/notes/orchestration) — agent d'évaluation appelé à la fin de chaque tâche
- Prompt Versioning — les notes alimentent le suivi des instructions
- [RAG Pipeline](/notes/rag-pipeline) — seuls les résultats réussis entrent dans la mémoire vectorielle
- [Dashboard Architecture](/notes/dashboard-architecture) — le panneau Eval Quality montre les notes et leur évolution
- Business Intelligence — le taux de réussite entre dans le calcul du retour sur investissement

---

## Journal de réalisation

**Construit : 2026-04-29**

### Fichiers créés
- `orchestrator/evaluator/__init__.py` — accès public au module
- `orchestrator/evaluator/eval_agent.py` — module d'évaluation complet

### Ce qui a été construit
- **Classe de données `EvalResult`** — `scores` (5 dimensions), `total` (25 au maximum), booléens `passed`/`warned`/`failed`, `issues`, `improvement_suggestion`, `eval_model`, `cost_usd`, champ de repli `error` ; `label()` donne "PASS"/"WARN"/"FAIL" ; `to_dict()` pour l'écriture en JSONL
- **`score_output(task_id, agent_type, instruction, output, model_used)`** — appelle `claude-haiku-4-5-20251001` avec la grille à 5 dimensions ; lit la réponse JSON ; calcule le coût selon les tokens ; en cas d'erreur réseau ou de lecture, renvoie `EvalResult.error_result()` sans jamais planter
- **`record_eval(result)`** — ajoute une ligne à `logs/evals/YYYY-MM-DD.jsonl` ; appelle `_update_prompt_stats()` pour mettre à jour `logs/prompt_stats.json`
- **`load_prompt_stats(agent_type)`** — lit les statistiques par agent (exécutions, réussis/avertissements/échecs, avg_score, pass_rate, tendance)
- **`check_prompt_health(agent_type)`** — renvoie une alerte quand `pass_rate < 0.85` après ≥10 exécutions ; l'orchestrateur émet l'événement `eval_prompt_health_alert`
- **`_compute_trend(entry)`** — en progrès ≥90%, stable ≥80%, en baisse ≥70%, critique <70%

### Relié à
- Imports de `orchestrator/orchestrator.py` — indicateur `_evaluator_available`, sans blocage si l'import échoue
- Fin de tâche dans `orchestrator.py` — `_score_output()` appelée après chaque tâche `COMPLETED` ; `_record_eval()` enregistre le résultat ; ajout au RAG seulement si `not _eval_result.failed` : les résultats échoués (total < 15) n'entrent pas dans la mémoire vectorielle
- `emit_event("info", "eval_complete")` à chaque résultat noté
- `emit_event("warn", "eval_prompt_health_alert")` quand le pass_rate d'un agent passe sous le seuil

### Ce qui manque encore
- Panneau « Eval Quality » — `load_prompt_stats()` et `logs/evals/` ne sont pas encore affichés dans l'interface
- Amélioration automatique des instructions — [construit] 2026-05-19 (tâche 116) : `orchestrator/evaluator/improver.py` — 3 FAIL de suite déclenchent une réécriture par Opus, enregistrée comme candidate avec PromptStore.save(promote=False). Reliée à orchestrator.py après _check_prompt_health. emit_event(prompt_improved) + alerte Telegram à chaque réécriture.
- Tests A/B des instructions — le routage selon `pass_rate` n'est pas encore relié au routeur (tâche 117, prévue à la prochaine session)
