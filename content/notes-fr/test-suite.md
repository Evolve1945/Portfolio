> 283 tests automatiques qui couvrent les modules principaux de l'orchestrateur. Ajoutés pendant l'extension de la couverture de tests (commit 1664176).

---

## Ce qui est testé

| Fichier de test | Composant | Ce qu'il couvre |
|---|---|---|
| `test_budget_guard.py` | `orchestrator/budget/guard.py` | Plafonds par jour et par mois, limites de tokens par tâche, adresse de dérogation |
| `test_contracts.py` | `orchestrator/contracts/` | Vérification des contrats, décisions d'application, listes autorisées |
| `test_dag_executor.py` | `orchestrator/dag/executor.py` | Ordre des étapes, exécution en parallèle, annulation en cas d'échec |
| `test_dag_loader.py` | `orchestrator/dag/loader.py` | Lecture des pipelines YAML, vérification du schéma, détection des cycles |
| `test_dag_models.py` | `orchestrator/dag/models.py` | Vérification des modèles PipelineDef et PipelineTaskDef |
| `test_evaluator.py` | `orchestrator/evaluator/eval_agent.py` | Lecture des notes, classement par seuil, comportement en cas d'erreur |
| `test_router.py` | `orchestrator/router/` | Priorité des adaptateurs, chaîne de secours, limites d'utilisation et erreurs 5xx |
| `test_scheduler_parser.py` | `orchestrator/scheduler/parser.py` | Lecture de cron et des formats en clair, cas limites |
| `test_security_sanitizer.py` | `orchestrator/security/sanitizer.py` | Détection des injections, décodage base64, classement du risque |
| `test_security_secrets.py` | `orchestrator/security/secrets.py` | Reconnaissance de 15 types d'identifiants, masquage |
| `test_security_trust.py` | `orchestrator/security/trust.py` | Attribution du niveau de confiance, fusion, abaissement |

---

## Résumé de la couverture

283 tests au total. Les 11 modules de test réussissent à la dernière exécution vérifiée.

Domaines principaux :
- Budget Guard : plafonds, record(), check_before_call()
- Contrats d'agents : vérification du schéma, décisions de contrôle
- DAG : exécution en parallèle, détection des cycles, propagation des échecs
- Sécurité : tous les motifs d'injection et de secrets, niveaux de confiance
- Routeur : ordre de la chaîne de secours, déclencheurs selon l'erreur

---

## Lancer les tests

```bash
# All tests
pytest tests/

# Single module
pytest tests/test_security_trust.py -v

# With coverage report
pytest tests/ --cov=orchestrator --cov-report=term-missing
```

Demande `pytest` et `pytest-cov` :
```
pip install pytest pytest-cov
```

---

## Contexte

Le bug de la file LIFO (bug B1) aurait été repéré tout de suite par un test `test_priority_queue.py`. La situation de concurrence du disjoncteur (bug B2) l'aurait été par un test `test_circuit_breaker.py` avec des threads simultanés. Ces tests ont été ajoutés justement pour éviter ce genre de régression : voir les recommandations de l'audit de la phase 7 (tâche 114).

---

## Limites connues

- `orchestrator/orchestrator.py` lui-même (le moteur principal) n'a pas de tests d'intégration ; tester l'ensemble (file, envoi et disjoncteur) est prévu dans la tâche 114
- Pas de tests pour `watchdog.py` : sa logique de relance demande de gérer des processus, difficile à tester isolément
- Pas de tests pour les notifications Telegram ni le webhook Discord

---

## Notes liées

- [Orchestration](/notes/orchestration) — le principal composant testé
- errors/B1-LIFO-queue-fix — bug à l'origine de ces tests
- errors/B2-circuit-breaker-race — bug à l'origine de ces tests
- [Architecture Decision Records](/notes/architecture-decision-records) — tâche 114 dans Project Progress
