## De quoi s'agit-il
Google Gemini est le modèle de secours de troisième niveau dans la chaîne multi-modèles. Si Claude et GPT-4o sont tous deux indisponibles, l'écosystème essaie Gemini 1.5 Flash, le modèle rapide et bon marché de Google. Il n'est le modèle principal d'aucune catégorie, mais la dernière option dans le cloud avant un modèle local (Ollama, quand il sera construit) ou une remise en file.

## Pourquoi c'est important
Une chaîne à trois niveaux améliore beaucoup la disponibilité. Il arrive que Claude et GPT-4o aient des limites ou de courtes pannes en même temps, surtout aux heures de pointe. Gemini est une troisième option indépendante, avec sa propre clé, ses propres limites et sa propre infrastructure. La probabilité que les trois soient indisponibles en même temps est donc extrêmement faible en temps normal.

## Comment ça marche
Le `GeminiAdapter` de `orchestrator/router/adapters.py` entoure le SDK Python Google Generative AI. Il convertit le format standard de l'écosystème (instructions système + message) vers celui de Gemini. La structure est un peu différente de celle d'Anthropic ou d'OpenAI : les instructions système sont un paramètre à part, pas un message de la conversation.

Gemini 1.5 Flash est préféré à Gemini 1.5 Pro, car il est nettement plus rapide et moins cher. Quand une tâche a déjà échoué sur Claude et GPT-4o, l'important est d'obtenir une réponse correcte, pas la meilleure possible. Sa qualité suffit pour la plupart des tâches courantes, même un peu en dessous de Sonnet ou GPT-4o.

La variable `GOOGLE_API_KEY` active la liaison. Si elle manque, l'adaptateur Gemini n'est simplement pas ajouté à la chaîne, et le système fonctionne avec deux niveaux.

## État actuel
 Construit : GeminiAdapter réalisé et relié à la chaîne de secours du routeur.

## Fichiers clés
- `orchestrator/router/adapters.py` — classe `GeminiAdapter`

## Questions ouvertes et limites connues
- Pour les tâches en JSON structuré, Gemini s'écarte parfois du schéma attendu. L'adaptateur corrige les cas simples, mais les sorties structurées complexes peuvent être moins fiables qu'avec Claude ou GPT-4o.

## Notes liées
- [Multi-Model Router](/notes/multi-model-router) — Gemini est le troisième niveau de la chaîne
- [Anthropic API](/notes/anthropic-api) — premier choix (principal)
- [OpenAI API](/notes/openai-api) — deuxième choix (premier secours)
- Features/Planned/Ollama Local LLM — quatrième niveau (prévu, modèle local gratuit)
