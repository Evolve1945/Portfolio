## De quoi s'agit-il
L'API d'OpenAI a trois rôles dans le Claude Ecosystem : c'est le premier secours quand Claude est limité (avec GPT-4o), elle fournit le modèle d'embedding du pipeline RAG (`text-embedding-3-small`), et elle fournira la transcription de l'interface vocale prévue (avec Whisper). Une seule `OPENAI_API_KEY` active les trois.

## Pourquoi c'est important
L'API d'OpenAI est la principale protection quand Claude est indisponible. Sans secours, une limite d'utilisation pourrait bloquer toute la file pendant plusieurs minutes. GPT-4o est d'un niveau comparable à Claude Sonnet : c'est un bon remplaçant. Le modèle d'embedding est aussi essentiel : tout le pipeline RAG, donc la mémoire à long terme, en dépend. Un secours local existe, mais le modèle d'OpenAI est nettement plus rapide et plus régulier.

## Comment ça marche
**Secours GPT-4o :** l'`OpenAIAdapter` de `orchestrator/router/adapters.py` entoure le SDK Python d'OpenAI. Quand un appel à Claude échoue à cause d'une limite (429) ou d'une erreur serveur (5xx), le routeur réessaie aussitôt avec lui. La demande passe du format d'Anthropic à celui d'OpenAI (proches, mais pas identiques). Son coût est suivi à part dans la base du budget, pour voir exactement ce qu'ont coûté les secours par rapport aux appels principaux.

**Embeddings :** le module `rag/embedder.py` appelle `text-embedding-3-small` pour convertir du texte en vecteurs stockés dans ChromaDB. Ce modèle produit des vecteurs de 1,536 dimensions pour $0.00002 les 1,000 tokens : c'est très bon marché. Une journée courante de 50 tâches avec recherches RAG coûte environ $0.002.

**Whisper (prévu) :** quand l'interface vocale sera construite, la même clé servira au modèle de transcription Whisper d'OpenAI. Il accepte l'audio en OGG/MP3/WAV et renvoie le texte. Prix : $0.006 par minute, soit moins de $0.001 pour une commande vocale de 10 secondes.

## État actuel
 Construit : le secours GPT-4o et les embeddings `text-embedding-3-small` sont actifs. Whisper attend l'interface vocale.

## Fichiers clés
- `orchestrator/router/adapters.py` — classe `OpenAIAdapter`
- `rag/embedder.py` — appels d'embedding avec `text-embedding-3-small`
- `rag/local_embedder.py` — secours local quand OpenAI est indisponible

## Questions ouvertes et limites connues
- Le secours local (`sentence-transformers`) produit des vecteurs d'une autre dimension que le modèle d'OpenAI. ChromaDB détecte et gère ce décalage, mais les recherches dans des collections mélangées peuvent être un peu moins précises.

## Notes liées
- [Multi-Model Router](/notes/multi-model-router) — GPT-4o est le premier niveau de secours
- [RAG Pipeline](/notes/rag-pipeline) — dépend de cette liaison pour les embeddings
- [Voice Interface](/notes/voice-interface) — transcription avec Whisper
- [Google Gemini](/notes/google-gemini-integration) — deuxième secours après GPT-4o
