## De quoi s'agit-il
Le modèle sonar-pro de Perplexity, utilisé par son API compatible avec OpenAI.
Modèle principal de l'agent `deep-researcher`, pour les tâches qui
profitent d'une recherche web en temps réel combinée à la synthèse d'un modèle.

## Pourquoi c'est important
Perplexity sonar-pro cherche sur le web pendant qu'il répond et donne
des réponses à jour, avec leurs sources. L'agent `deep-researcher` traite les tâches où
les connaissances du modèle sont trop anciennes : analyse de concurrents, résumé d'actualité, données
de marché et vérification de faits sur le web.

## Comment ça marche
`orchestrator/integrations/perplexity_client.py` contient une seule fonction,
`_perplexity_complete()`, qui :
1. Lit `PERPLEXITY_API_KEY` dans l'environnement — renvoie `None` (retour à Sonnet) si elle manque
2. Construit une demande compatible OpenAI, avec le message système en tête
3. Appelle `https://api.perplexity.ai` avec le SDK Python `openai`
4. Renvoie `(text, "sonar-pro", Usage)` en cas de succès
5. Renvoie `None` en cas d'erreur d'API — l'exécuteur revient automatiquement à Sonnet

Le dictionnaire `_NON_ANTHROPIC_ROUTERS` de l'exécuteur associe `"deep-researcher"` à
`_perplexity_complete`, vérifié avant le routeur Anthropic habituel dans `_run_via_router()`.

## Fichiers clés
- `orchestrator/integrations/perplexity_client.py` — liaison légère, sans blocage
- `orchestrator/executor/executor.py` — dictionnaire `_NON_ANTHROPIC_ROUTERS`, routage

## Configuration
- Variable : `PERPLEXITY_API_KEY` — à prendre sur www.perplexity.ai/settings/api
- Modèle : `sonar-pro`
- Adresse : `https://api.perplexity.ai`
- Coût estimé : ~$0.003/1K tokens en entrée, ~$0.015/1K en sortie (recherche comprise)

## Décisions
2026-06-01 — sonar-pro préféré à sonar-small : les tâches de deep-researcher sont
des recherches importantes, où la qualité compte plus que le coût. sonar-pro
donne plus de résultats et une meilleure synthèse. sonar-small reste possible
en changeant `_MODEL` dans perplexity_client.py si le coût devient un problème.

## Notes liées
- [Qwen](/notes/qwen-local-llama-cpp) — liaison semblable, pour l'agent processor
- [Orchestrator](/notes/orchestrator) — le routage de l'exécuteur s'y trouve
