## De quoi s'agit-il
ChromaDB est la base vectorielle locale (une base qui stocke l'information sous forme d'empreintes numériques, pour chercher par le sens et non par les mots exacts) derrière le pipeline RAG. Résultats de tâches, notes, fichiers de code, corrections et événements y sont convertis en vecteurs. Quand un agent commence une tâche, il y cherche les expériences passées les plus proches et s'en sert comme contexte.

## Pourquoi c'est important
ChromaDB est le moteur de la mémoire à long terme de l'écosystème. Sans elle, chaque tâche repartirait de zéro, sans savoir ce qui a déjà été fait. Elle permet d'apprendre en continu : chaque tâche terminée enrichit la mémoire et aide les suivantes. Elle permet aussi la recherche par le sens qui rend le RAG utile : trouver non seulement les notes qui contiennent les mêmes mots, mais celles qui parlent de la même idée avec d'autres termes.

## Comment ça marche
ChromaDB tourne entièrement en local : c'est une bibliothèque Python qui gère un dossier de vecteurs sur le disque (`rag_store/chroma/`). Aucun serveur externe ni connexion internet n'est nécessaire. Le mode `PersistentClient` garantit que les vecteurs survivent aux redémarrages et sont écrits tout de suite.

L'écosystème utilise 9 collections séparées, en somme 9 petites bases indépendantes pour différents types de contenu. Ainsi, un agent qui cherche des résultats passés ne tombe pas sur des fichiers de code ou des journaux : la recherche est déjà limitée au bon type de données.

Chaque document stocké contient le texte, le vecteur et des métadonnées comme `agent_type`, `task_id`, `timestamp`, `cost_usd` et `trust_level`. Ce dernier champ a été ajouté pendant le renforcement de la sécurité : INTERNAL ou EXTERNAL est inscrit sur chaque extrait à son ajout, pour pouvoir filtrer plus tard selon la confiance.

Une recherche convertit le texte en vecteur avec le même modèle que celui du stockage, puis trouve les vecteurs les plus proches (de sens le plus semblable). Les N meilleurs résultats sont renvoyés avec leur score, leur texte et leurs métadonnées.

## État actuel
 Construit : PersistentClient confirmé actif, 9 collections, champ trust_level sur tous les extraits, compatible avec le modèle d'embedding local de secours.

## Fichiers clés
- `rag/store.py` — client ChromaDB, gestion des collections, fonctions d'ajout et de recherche
- `rag_store/chroma/` — emplacement sur le disque (créé automatiquement)

## Questions ouvertes et limites connues
- Si le modèle d'embedding d'OpenAI et le modèle local de secours sont utilisés dans la même collection (après une panne de l'API), les recherches peuvent être moins précises, car leurs espaces vectoriels sont incompatibles. ChromaDB détecte ce décalage, mais une solution propre (des collections séparées par modèle) n'est pas encore réalisée.

## Notes liées
- [RAG Pipeline](/notes/rag-pipeline) — le pipeline qui alimente et interroge ChromaDB
- [OpenAI API](/notes/openai-api) — fournit le modèle d'embedding principal
- Security/Trust Boundary Classifier — le niveau de confiance de chaque extrait de ChromaDB
