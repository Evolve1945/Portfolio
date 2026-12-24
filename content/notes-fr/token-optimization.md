> Chaque token coûte de l'argent et du temps. Cette couche applique des **méthodes systématiques** pour réduire le contexte de 60–80% sans perdre en capacité.

---

## Les niveaux du budget de tokens

```
 Full Task Context (naive) ~80,000 tokens
 ─────────────────────────────────────────────────
 After prompt caching −30% 56,000
 After RAG (retrieve, not ingest) −45% 30,800
 After context compression −35% 20,000
 After tool call batching −15% 17,000
 After differential vision frames −20% 13,600
 ─────────────────────────────────────────────────
 Final effective context ~13,600 tokens (83% reduction)
```

---

## Méthode 1 — Cache des instructions

**Quoi :** mettre en cache les parties fixes des instructions système (jusqu'à 80% sont identiques d'un appel à l'autre).

**Comment (Anthropic) :**
```python
messages = [
 {
 "role": "user",
 "content": [
 {
 "type": "text",
 "text": system_prompt,
 "cache_control": {"type": "ephemeral"} # cache for 5 min
 },
 {"type": "text", "text": user_query}
 ]
 }
]
```

**Économies :** ~30% de tokens en moins, ~85% de coût en moins sur la partie en cache.

---

## Méthode 2 — Pipeline RAG

Voir [RAG Pipeline](/notes/rag-pipeline) pour tous les détails.

**En résumé :**
- Au lieu de placer des documents entiers dans le contexte, les stocker dans une base vectorielle
- Ne récupérer que les 3–5 extraits les plus utiles au moment de la demande
- **Économie habituelle : 60–75% du contexte**

---

## Méthode 3 — Compression du contexte

**Résumé glissant :**
```
Every N messages:
 1. Summarise conversation so far in <500 tokens
 2. Replace raw messages with summary
 3. Keep only last 3 raw messages (for recency)

Prompt:
"Compress the following conversation into a 3-sentence summary 
preserving: decisions made, open questions, current task state."
```

**Compression par niveaux (inspirée de MemGPT) :**
- **Mémoire de travail** — les 5 derniers échanges, bruts
- **Mémoire épisodique** — sessions résumées
- **Mémoire sémantique** — seulement les faits et décisions extraits

---

## Méthode 4 — Regrouper les appels d'outils

Au lieu de :
```
read_file(a) read_file(b) read_file(c) # 3 round trips
```

Faire :
```
batch_read([a, b, c]) # 1 round trip, same context used once
```

Réduit de ~40% les tokens perdus en allers-retours.

---

## Méthode 5 — N'envoyer que les différences d'image

Pour les tâches qui observent l'écran :
- Capturer l'image complète à la première observation
- Ensuite, n'envoyer que les **zones modifiées**, découpées
- Utiliser l'OCR sur les zones de texte : les tokens de texte coûtent ~20x moins que ceux d'image

**Comparaison des coûts :**
| Méthode | Tokens / observation |
|---|---|
| Capture complète en 1080p | ~1,200 |
| Zone modifiée découpée | ~200 |
| Extraction du texte par OCR | ~60 |

---

## Méthode 6 — Imposer un format structuré

Obliger les agents à répondre en JSON/YAML compact plutôt qu'en phrases :
```
Bad: "I found that the Apollo server configuration file is located at..." (~40 tokens)
Good: {"file": "apollo.conf", "path": "/etc/apollo/"} (~12 tokens)
```

Économise ~70% sur les échanges entre agents.

---

## Méthode 7 — Supprimer les doublons de sens

Avant d'ajouter les extraits récupérés :
1. Calculer l'empreinte de chaque extrait
2. Mesurer la similarité cosinus entre les candidats
3. Écarter les extraits à plus de 0.92 de similarité avec ceux déjà retenus

Évite d'ajouter le même fait sous 3 formes différentes.

---

## Références du secteur

| Système | Méthode | Équivalent ici |
|---|---|---|
| Amazon Bedrock | Cache des instructions, bases de connaissances | Méthodes 1 + 2 |
| Apple Intelligence | Tri par un petit modèle sur l'appareil | Confier les tâches simples à Haiku |
| OpenAI | Conversations avec messages tronqués | Méthode 3 |
| Google Gemini | Fenêtre de 1M de tokens (brute) | Ici, on compresse : moins cher |
| Anthropic | Réflexion étendue, cache des instructions | Méthode 1 + budget de raisonnement |

---

## Notes liées

- [RAG Pipeline](/notes/rag-pipeline) — méthode de recherche
- [Memory Layer](/notes/memory-layer) — là où vivent les souvenirs compressés
- [Orchestration](/notes/orchestration) — applique le budget de tokens par agent
- Prompt Library — instructions optimisées et mises en cache
