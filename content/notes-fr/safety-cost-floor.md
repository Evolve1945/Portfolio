> Construit le 2026-07-13. Les quatre garde-fous les moins chers et les plus utiles des
> 100 propositions (étape n° 1 conseillée) : ils réduisent le risque d'augmenter
> l'autonomie et de laisser la forge activer des compétences. Tous sont livrés DÉSACTIVÉS derrière des réglages
> et **sans blocage** (une erreur interne laisse passer l'action ; les contrôles existants, contrats et
> appels système, restent principaux). Vérifiés sans effet à l'arrêt. Suite : **1222 tests au vert**.

## Pourquoi ces quatre d'abord

Augmenter l'autonomie, ou laisser la [forge de compétences](/notes/skill-system-library-forge-injection) activer
des compétences seule, n'est sûr que si un emballement ne peut pas (a) dépenser sans limite,
(b) tourner sans fin, (c) sortir de ses permissions ou (d) se laisser convaincre de faire un appel
dangereux. Ces quatre contrôles ferment exactement ces failles, à bas coût, avant d'activer
quoi que ce soit de plus ambitieux.

## Les quatre contrôles

### P12 — Plafond strict de dépense quotidienne par agent
`orchestrator/router/ceiling.py` · réglage `SPEND_CEILING_ENABLED`

Le `precall_guard` actuel du [Budget Guard](/notes/budget-guard) limite le coût prévu d'UNE tâche. Il
ne repère pas l'**accumulation** : les emballements documentés ($6.5k pour une boucle de tentatives,
$47k pour deux agents qui se répondaient pendant 11 jours) sont faits de beaucoup de petits appels, pas d'un
gros. Ce contrôle suit la dépense par agent et par jour dans SQLite (`ceiling.db`) et s'arrête net
au plafond, au moment de l'appel dans `mesh/agent_server.py`, EN DEHORS
de la logique de l'agent. Un dépassement lève `DailyCeilingExceeded` (échec de la tâche). Par défaut,
$1.00 par agent et par jour ; réglage par agent `SPEND_CEILING_<AGENT>_USD`.

### P13 — Détecteur de boucles
`orchestrator/tool_loop.py` (`LoopDetector`) · réglage `LOOP_DETECT_ENABLED`

Un même `(tool, args)` répété au-delà d'un seuil (4 par défaut) arrête la branche,
renvoie au modèle un résultat « LOOP DETECTED » et ouvre une demande d'approbation. Un
détecteur neuf est créé à chaque exécution : rien ne passe d'une tâche à l'autre. Repère tôt
un emballement que les plafonds ne voient que tard.

### P41 — Priorité des permissions par couches
`orchestrator/permissions.py` · réglage `LAYERED_PERMISSIONS_ENABLED`

Une seule fonction combine tous les signaux de permission dans un ordre fixe et vérifiable :
**hook > deny > ask > dial-mode > allow** (le modèle de Claude Code). L'avantage par rapport à
un simple niveau d'autonomie : le **contrat d'un agent peut interdire une action précise, ou imposer
une demande, même si le niveau global la permettait** : un veto que ce niveau ne peut pas
annuler. Les actions en lecture seule ne dépendent jamais du niveau. Combine les signaux
d'interdiction et de demande des modules Agentic OS avec le niveau d'autonomie.

### P42 — Contrôle par classement en deux étapes
`orchestrator/classifier_gate.py` · réglage `CLASSIFIER_GATE_ENABLED`

Le modèle du mode automatique de Claude Code : un avis **local** et bon marché sur chaque appel d'outil ;
seuls les appels signalés passent à un jugement par **Sonnet**, selon ~10 règles de blocage
fixes (fuite de secrets, baisse de sécurité, franchissement d'une frontière de confiance, contournement
d'une relecture, opérations financières non approuvées, …). Les deux étapes ne voient **que la demande et la
commande exacte**, jamais le raisonnement de l'agent ni les sorties d'outils : un agent
ne peut pas se justifier pour passer, et un texte injecté ne peut pas influencer la décision. Une personne
intervient après N blocages de suite ou M au total. Réutilise la chaîne de `skills/llm.py`
(local d'abord, Sonnet au maximum).

## Fichiers clés

- `orchestrator/router/ceiling.py` — SpendCeiling, DailyCeilingExceeded, get_ceiling()
- `orchestrator/tool_loop.py` — LoopDetector + liaison `_classifier_gate` / `_loop`
- `orchestrator/permissions.py` — `resolve()`, PermissionDecision
- `orchestrator/classifier_gate.py` — ClassifierGate, BLOCK_RULES, build_default_gate()
- `orchestrator/mesh/agent_server.py` — contrôle du plafond et enregistrement au moment de l'appel
- Tests : `tests/test_spend_ceiling.py`, `test_loop_detector.py`, `test_permissions.py`,
 `test_classifier_gate.py` (+38 tests)

## Réglages (tous DÉSACTIVÉS par défaut — voir `.env.example`)

`SPEND_CEILING_ENABLED` · `SPEND_CEILING_DAILY_USD` (1.00) · `LOOP_DETECT_ENABLED` ·
`LOOP_DETECT_THRESHOLD` (4) · `LAYERED_PERMISSIONS_ENABLED` · `CLASSIFIER_GATE_ENABLED`.

## Ordre d'activation conseillé

SPEND_CEILING + LOOP_DETECT d'abord (risque le plus faible, aucun coût), puis LAYERED_PERMISSIONS
(surveiller l'excès de demandes à bas niveau), CLASSIFIER_GATE en dernier (ajoute un appel local+Sonnet
à chaque usage d'outil ; demande ANTHROPIC_API_KEY ou LOCAL_TIER_ENABLED, sinon laisse passer).

## Notes liées
- 100 propositions — ceci est l'étape n° 1 · [Budget Guard](/notes/budget-guard) · [Tool Loop](/notes/tool-loop)
- [Agentic OS Modules](/notes/agentic-os-modules) · [Skill System](/notes/skill-system-library-forge-injection) (ce qu'ils rendent plus sûr)
