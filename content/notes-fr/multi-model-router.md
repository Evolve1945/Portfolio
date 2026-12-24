> **Bascule automatique.** Chaque tâche essaie d'abord Claude. En cas de limite d'utilisation, d'erreur serveur ou de délai dépassé, elle est relancée en silence sur GPT-4o, puis Gemini, sans que l'orchestrateur ni l'appelant le sache.

---

## Ordre de bascule

```
Task instruction
 │
 ▼
 ClaudeAdapter (claude-sonnet-4-6)
 │ success return result + model_used="claude-sonnet-4-6"
 │ 429 / 5xx / timeout failover 
 ▼
 OpenAIAdapter (gpt-4o)
 │ success return result + model_used="gpt-4o"
 │ 429 / 5xx / timeout failover 
 ▼
 GeminiAdapter (gemini-1.5-flash)
 │ success return result + model_used="gemini-1.5-flash"
 │ all failed AllModelsFailedError task DLQ
```

---

## Déclencheurs de la bascule

| Déclencheur | Code HTTP | Comportement |
|---|---|---|
| Limite d'utilisation | 429 | Bascule immédiate vers le modèle suivant |
| Erreur serveur | 5xx / 529 | Bascule immédiate |
| Délai dépassé | — | Délai par appel (celui du type d'agent) |
| Erreur d'authentification | 401 / 403 | **Pas** de bascule — transmise comme erreur de la tâche |

---

## Fichiers

```
orchestrator/
├── router/
│ ├── __init__.py — exports ModelRouter + all adapters
│ ├── adapters.py — ClaudeAdapter, OpenAIAdapter, GeminiAdapter
│ └── router.py — ModelRouter (failover chain logic)
├── requirements.txt — anthropic, openai, google-generativeai
└── orchestrator.py — imports router, initialises from .env keys
```

---

## Installation

Installer les dépendances :
```bash
cd orchestrator
pip install -r requirements.txt --break-system-packages
```

Ajouter à `.env` :
```env
ANTHROPIC_API_KEY=sk-ant-... # Claude (primary)
OPENAI_API_KEY=sk-proj-... # GPT-4o (fallback #1) — already present from RAG
GOOGLE_API_KEY=AIza... # Gemini (fallback #2) — free at aistudio.google.com
```

Le routeur est **adaptatif** : il construit la chaîne avec les clés présentes.
Avec seulement `ANTHROPIC_API_KEY` : un seul modèle, pas de secours.
Avec les trois : chaîne complète à 3 niveaux.

---

## Ce que reçoit l'orchestrateur

Chaque appel `run()` d'un agent renvoie maintenant :
```python
{
 "output": "<model response text>",
 "tokens_in": 1240,
 "tokens_out": 380,
 "cost": 0.00941,
 "model_used": "claude-sonnet-4-6" # or "gpt-4o" or "gemini-1.5-flash"
}
```

`model_used` est enregistré avec la tâche et transmis au tableau de bord : on voit quel modèle a traité chaque tâche.

---

## Tarifs (pour 1K tokens)

| Modèle | Entrée | Sortie |
|---|---|---|
| claude-opus-4-6 | $0.015 | $0.075 |
| claude-sonnet-4-6 | $0.003 | $0.015 |
| claude-haiku-4-5 | $0.00025 | $0.00125 |
| gpt-4o | $0.0025 | $0.010 |
| gpt-4o-mini | $0.00015 | $0.0006 |
| gemini-1.5-flash | $0.000075 | $0.0003 |
| gemini-1.5-pro | $0.0035 | $0.0105 |

Passer à Gemini coûte **40× moins cher** que Claude Sonnet pour les tokens d'entrée.

---

## Événements du tableau de bord

| Événement | Niveau | Quand |
|---|---|---|
| `model_failover` | WARN | Une tâche a quitté le modèle principal |
| `task_complete` | INFO | Contient le champ `model_used` |

---

## Ajouter un modèle

1. Ajouter un `XyzAdapter(ModelAdapter)` dans `router/adapters.py`
2. Ajouter son tarif à `_RATES`
3. Ajouter sa clé d'API à `.env`
4. L'ajouter à la liste `_adapters` dans l'initialisation du routeur de `orchestrator.py`

---

## Notes liées

- [Orchestration](/notes/orchestration) — le moteur qui appelle le routeur pour chaque tâche
- Self-Healing System — garde le processus de l'orchestrateur en vie
- Cost Controls — limites de budget en plus du routeur (tâche 23)
- Ollama Integration — modèle local comme futur secours gratuit (tâche 32)

## Décisions

### 2026-06-01 — Session B + qwen-fix : routage des modèles hors Anthropic
Dictionnaire _NON_ANTHROPIC_ROUTERS d'executor.py : processor->_qwen_complete, deep-researcher->_perplexity_complete.
Ce routage passe avant la chaîne Anthropic dans _run_via_router(). S'il renvoie None -> la tâche va à Sonnet.
qwen_client.py : réécrit pour passer du cloud DashScope à llama.cpp en local sur LLAMA_BASE=http://localhost:11435.
 Modèle : LLAMA_MODEL=qwen3.6-27b-q3_k_s-mtp (mêmes variables que tiktok_process.py : une seule ligne .env pour les deux).
 _strip_think() retire les blocs de raisonnement <think>...</think> de Qwen3 avant de renvoyer le texte.
 Coût fixé à 0.0 (l'inférence locale est gratuite). Revient à Sonnet si le serveur llama.cpp ne répond pas.
perplexity_client.py : _perplexity_complete() avec sonar-pro sur https://api.perplexity.ai (compatible OpenAI).
 Lit PERPLEXITY_API_KEY ; renvoie None en cas d'échec -> retour à Sonnet.

### 2026-07-13 — P11 séparation architecte/éditeur (complète le routeur)
Nouveau `router/architect_editor.py` (désactivé, `ARCHITECT_EDITOR_ENABLED`). Le routeur choisit UN
modèle par tâche ; P11 répartit UNE tâche de code entre deux : un architecte fort (Sonnet) prépare en texte,
un éditeur bon marché (Qwen) applique les modifications, ce qui divise à peu près par deux le coût. En cas d'erreur, retour au chemin
normal à un seul modèle. Voir [Cost + Memory Block](/notes/cost-memory-block).
