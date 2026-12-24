> Construit le 2026-07-16 (quatrième bloc de 100_PROPOSITIONS, après [Safety Floor](/notes/safety-cost-floor),
> [Durable Execution](/notes/durable-execution-eval-ratchet) et [Cost + Memory Block](/notes/cost-memory-block)). Étape n° 7. Les deux modules sont
> désactivés derrière des réglages, **sans blocage**, vérifiés sans effet à l'arrêt. Suite : **1299 au vert**.

## Pourquoi ceux-ci

Le cliquet d'évaluation ([Durable Execution](/notes/durable-execution-eval-ratchet)) note le *résultat final* d'une exécution. Mais une exécution peut
donner la bonne réponse tout en choisissant le mauvais outil, en tournant en boucle ou en passant la main au
mauvais agent : des régressions invisibles quand on ne juge que le résultat. P51 note les *étapes*. Et
comme la forge continue d'écrire des compétences, P71 fixe leur format au standard ouvert et portable, pour que
toute la bibliothèque reste utilisable avec n'importe quel outil Agent Skills, pas seulement celui-ci.

## Évaluation de la trace (P51)
`orchestrator/evaluator/trace_grader.py` · réglage `TRACE_GRADING_ENABLED`

Relit une trace enregistrée (l'arbre d'étapes de [tracing.py](/notes/observability)) et note les
étapes intermédiaires selon une grille : l'évaluation par étapes d'OpenAI/Braintrust, en local.

- `grade_spans(spans, rubric, llm_fn, threshold)` est le cœur, une fonction pure et testable hors ligne.
 Contrôles par règles (sans modèle) : **error_free** (poids 2), **no_tool_loops** (même outil
 lancé N+ fois de suite), **tool_choice** (aucun outil interdit),
 **expected_tools** (les outils prévus ont bien été utilisés), **step_budget** (nombre d'étapes outil+modèle
 ≤ plafond), **termination** (étape racine terminée, pas d'exécution en suspens), **handoff_valid**
 (passages de relais dans l'ensemble autorisé). Une `llm_fn` fournie ajoute un contrôle facultatif,
 jugé par un modèle : **step_quality**.
- La note est la part pondérée des contrôles réussis ; une étape en erreur empêche la réussite, quelle que soit la note.
- `TraceGrader(fetch_spans_fn).grade_trace(trace_id, rubric)` charge puis note ; renvoie
 `None` si le réglage est désactivé, s'il n'y a pas de source, si la trace est vide ou en cas
 d'erreur (sans blocage). `build_default()` relie la source au vrai Tracer.

## Contrôle du standard ouvert SKILL.md (P71)
`orchestrator/skills/standard.py` · réglage `SKILL_STANDARD_GATE_ENABLED`

La bibliothèque utilise déjà des fichiers SKILL.md standard : elle est donc compatible avec le standard ouvert
Agent Skills (agentskills.io, le schéma que lisent ~40 applications). Ce contrôle
garantit que les résultats de la forge ne s'en éloignent pas en silence. Le [_SPEC.md](/notes/skill-system-library-forge-injection) de l'écosystème
est un **sur-ensemble** plus riche (métadonnées supplémentaires + corps XML strict) ; les autres outils ignorent
les ajouts, donc une compétence n'a qu'à respecter le minimum :

- métadonnées YAML entre `---`/`---` ; **name** présent, en kebab-case, ≤ 64 caractères ;
 **description** présente, non vide, ≤ 1024 caractères ; un corps Markdown non vide.
- `validate_open_standard(text)` / `validate_skill_file(path)` `(ok, issues)`.
- `standard_gate(name, body)` a la même forme que le contrôle `gate_fn(name, body)` de promotion
 de la forge — renvoie `True` (sans effet) quand le réglage est désactivé, donc le [lint](/notes/skill-system-library-forge-injection)
 actuel reste le contrôle de référence ; sans blocage (jamais arrêté par sa propre erreur).

## Fichiers clés
- `orchestrator/evaluator/trace_grader.py` — grade_spans, TraceGrader, build_default
- `orchestrator/skills/standard.py` — validate_open_standard, standard_gate
- Tests : `tests/test_trace_grader.py` (15), `tests/test_skill_standard.py` (14) — +29 ; suite 1299

## Réglages (tous deux DÉSACTIVÉS — voir `.env.example`)
`TRACE_GRADING_ENABLED` · `SKILL_STANDARD_GATE_ENABLED`

## Notes liées
- 100 propositions (étape n° 7 FAITE) · [Durable Execution](/notes/durable-execution-eval-ratchet) (contrôle du résultat)
- [Observability](/notes/observability) (les traces notées ici) · [Skill System](/notes/skill-system-library-forge-injection) · [Agentic OS Modules](/notes/agentic-os-modules)
