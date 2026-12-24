## De quoi s'agit-il
L'API d'Anthropic donne accès à Claude, le principal modèle d'IA du Claude Ecosystem. Trois modèles sont utilisés selon la tâche : Claude Haiku (rapide et bon marché, pour le classement, les résumés, les tags et les évaluations), Claude Sonnet (le modèle principal, pour la plupart des tâches) et Claude Opus (pour les raisonnements complexes, l'architecture et les décisions où la qualité compte le plus). L'accès se fait avec `ANTHROPIC_API_KEY`.

## Pourquoi c'est important
Claude est l'intelligence derrière chaque résultat de l'écosystème : chaque résumé, chaque morceau de code, chaque note d'évaluation, chaque plan. La qualité, la sûreté et les capacités de cette API déterminent directement ce que l'écosystème peut faire. La grande fenêtre de contexte de Claude Sonnet (200K tokens) permet d'ajouter un contexte RAG riche à chaque tâche, et sa bonne obéissance aux consignes le rend fiable pour les tâches structurées et encadrées des agents.

## Comment ça marche
La classe `ClaudeAdapter` de `orchestrator/router/adapters.py` entoure le SDK Python d'Anthropic. Elle gère le choix du modèle (Haiku/Sonnet/Opus), les instructions système, la mise en forme des messages, les erreurs (limites d'utilisation, serveur) et le calcul du coût à partir des tokens.

**Choix du modèle parmi les Claude :**
- Haiku (`claude-haiku-4-5`) — évaluations, tags de mémoire, classement simple et courts résumés. Coût : ~$0.00080 pour 1M de tokens en entrée, $0.0040 pour 1M en sortie.
- Sonnet (`claude-sonnet-4-6`) — par défaut pour les tâches courantes. Coût : ~$3.00 pour 1M de tokens en entrée, $15.00 pour 1M en sortie.
- Opus (`claude-opus-4-6`) — réservé à la planification, à l'architecture et aux tâches où Sonnet ne suffit pas. Coût : ~$15.00 pour 1M de tokens en entrée, $75.00 pour 1M en sortie.

**Limites d'utilisation :** quand l'API répond 429, le Multi-Model Router passe automatiquement à GPT-4o au lieu de réessayer, ce qui évite les retards en période chargée.

**Cache des instructions :** l'écosystème est conçu pour économiser les tokens. Les instructions système sont organisées pour profiter du cache d'Anthropic (le contenu répété au début du contexte est mis en cache et facturé moins cher).

La boucle d'évaluation utilise Haiku parce qu'il est assez bon marché (~$0.0002 par évaluation) pour passer après chaque tâche sans vraiment peser sur le budget.

## État actuel
 Construit : les trois modèles sont intégrés, la bascule en cas de limite est active, le coût par tâche est suivi.

## Fichiers clés
- `orchestrator/router/adapters.py` — `ClaudeAdapter`, avec choix du modèle et prix
- `orchestrator/evaluator/eval_agent.py` — Haiku comme juge des évaluations

## Questions ouvertes et limites connues
- Les noms des modèles sont écrits en dur dans plusieurs fichiers ; il faut un module central de constantes (relevé dans l'audit).

## Notes liées
- [Multi-Model Router](/notes/multi-model-router) — choisit entre Haiku/Sonnet/Opus et les fournisseurs de secours
- [OpenAI API](/notes/openai-api) — premier secours quand Claude est indisponible
- [Budget Guard](/notes/budget-guard) — suit la dépense d'API Anthropic par rapport aux plafonds du jour et du mois
