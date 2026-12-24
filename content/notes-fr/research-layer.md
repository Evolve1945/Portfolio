> Donne à Claude un **accès en direct au web** — chercher, lire, extraire et garder les résultats en mémoire.

---

## Composants

### Orion Browser
- Navigateur basé sur WebKit, par Kagi
- Accepte les extensions (Chrome + Firefox)
- Blocage intégré des publicités et traqueurs (pages plus propres = moins de tokens à lire)
- Futur : liaison avec l'API Orion ou MCP pour naviguer sans fenêtre

### Chrome MCP (`mcp__Claude_in_Chrome__*`)
- Lecture de la page par sa structure (sans capture d'écran)
- Exécution de JavaScript dans la page
- Remplissage de formulaires et navigation
- Recherche d'éléments par texte ou sélecteur

### Recherche web (outil `WebSearch`)
- Recherche basée sur Bing, avec l'outil intégré
- Renvoie titres + adresses + extraits
- Alimente la lecture des pages

### Lecture web (`mcp__workspace__web_fetch`)
- Récupère le contenu complet d'une page
- Renvoie un texte markdown nettoyé
- Utilisée après une recherche pour obtenir l'article complet

---

## Déroulement d'une recherche

```
Research Agent receives query
 │
 ▼
1. web_search(query) top 10 results (titles + snippets)
 │
 ▼
2. Filter: pick 3 most relevant URLs
 │
 ▼
3. web_fetch(url) × 3 full article content
 │
 ▼
4. Extract key facts structured JSON
 │
 ▼
5. Dedup + compress 300 token summary
 │
 ▼
6. Write to [Memory Layer](/notes/memory-layer) stored for future sessions
 │
 ▼
7. Return to Orchestrator typed JSON result
```

---

## Budget de tokens d'une recherche

| Étape | Tokens |
|---|---|
| Résultats de recherche (10 résultats) | ~800 |
| Lecture de 3 pages (2000 tokens chacune en moyenne) | ~6,000 |
| Extraction + compression | ~500 |
| **Total par recherche** | **~7,300** |

Avec le cache et sans doublons, une nouvelle demande sur le même sujet coûte ~500 tokens.

---

## Étapes prévues pour Orion

1. **Phase 1 (maintenant) :** utiliser Chrome MCP pour automatiser le navigateur
2. **Phase 2 :** créer une extension Orion qui propose une adresse MCP
3. **Phase 3 :** un profil Orion réservé à Claude (sans historique, cookies vides)

---

## Notes liées

- [Memory Layer](/notes/memory-layer) — les résultats de recherche y sont stockés
- [Token Optimization](/notes/token-optimization) — compression du contenu des pages
- [Orchestration](/notes/orchestration) — l'agent de recherche est lancé d'ici
- Prompt Injection Sanitizer — tout contenu web est nettoyé avant d'arriver à un agent
- Trust Boundary Classifier — données web marquées EXTERNAL avant tout traitement
- Google Gemini Features — inspiration pour l'ancrage dans des sources

### Test d'écho
- **Heure :** 2026-04-28 16:11:27
- **Agent:** `researcher` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,663 **Coût :** $0.01299
- **Résultat :** # Architecture du Claude Ecosystem — Résumé D'après la documentation retrouvée en mémoire, voici une vue structurée : --- ## Vue d'ensemble Le **Claude Ecosystem** est un **système d'orchestration d'IA modulaire, à plusieurs couches**, conçu pour coordonner des agents, gérer la mémoire et exécuter des tâches de façon …

### Test d'écho
- **Heure :** 2026-04-28 22:09:07
- **Agent:** `researcher` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,571 **Coût :** $0.01161
- **Résultat :** # Architecture du Claude Ecosystem — Résumé D'après la documentation retrouvée en mémoire, voici une vue structurée : --- ## Vue d'ensemble Le **Claude Ecosystem** est un **système d'orchestration d'IA modulaire, à plusieurs couches**, conçu pour coordonner des agents, gérer la mémoire et exécuter des tâches de façon …

### Test d'écho
- **Heure :** 2026-04-28 22:23:05
- **Agent:** `researcher` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,589 **Coût :** $0.01182
- **Résultat :** # Architecture du Claude Ecosystem — Résumé D'après la documentation retrouvée en mémoire, voici une vue structurée : --- ## Vue d'ensemble Le **Claude Ecosystem** est un **système d'orchestration d'IA modulaire, à plusieurs couches**, conçu pour coordonner des agents, gérer la mémoire et exécuter des tâches de façon …

### Chercher les derniers développements, les faits clés et les avis d'experts
- **Heure :** 2026-05-27 19:01:44
- **Agent:** `researcher` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 994 **Coût :** $0.00659
- **Résultat :** Je remarque qu'aucun **sujet** de recherche n'est précisé. Je dois aussi signaler une limite importante du système, visible dans le contexte : --- ## État du système Le circuit de recherche web est actuellement **OPEN** (en échec) : les outils de recherche en direct sont indisponibles …

### Chercher les derniers développements, les faits clés et les avis d'experts
- **Heure :** 2026-05-27 19:01:57
- **Agent:** `researcher` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,049 **Coût :** $0.00742
- **Résultat :** Je remarque qu'aucun **sujet** de recherche n'est précisé, et le contexte montre que le circuit de recherche web est en échec (Circuit OPEN). Voici l'état exact : --- ## État du système **Aucun sujet fourni**, et **la recherche web en direct est actuellement indisponible …

### Chercher les derniers développements, les faits clés et les avis d'experts
- **Heure :** 2026-05-27 19:02:10
- **Agent:** `researcher` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,054 **Coût :** $0.00729
- **Résultat :** Je remarque qu'**aucun sujet précis n'a été fourni**. Je dois aussi signaler une limite du système : --- ## État du système Le circuit de recherche web est actuellement **OPEN (en échec)**, donc **la recherche web en direct est indisponible** pour …

### Chercher les derniers développements, les faits clés et les avis d'experts
- **Heure :** 2026-05-27 19:02:14
- **Agent:** `researcher` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,014 **Coût :** $0.00669
- **Résultat :** Je remarque qu'**aucun sujet précis n'a été fourni**. Je dois aussi signaler une limite actuelle du système. --- ## État du système et limites D'après le contexte disponible, **le circuit de recherche web est en échec (ouvert)** : la recherche en direct …

### Chercher les derniers développements, les faits clés et les avis d'experts
- **Heure :** 2026-05-27 19:02:19
- **Agent:** `researcher` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,100 **Coût :** $0.00798
- **Résultat :** ## Aucun sujet précisé + limite du système **Réponse directe :** aucun sujet de recherche n'a été fourni, et la recherche web en direct est indisponible à cause d'une panne de circuit de l'agent de recherche. --- ## État du système | Composant | État | |-----------|--------| | W …

### Donner un résumé de l'architecture du Claude Ecosystem.
- **Heure :** 2026-05-27 19:03:09
- **Agent:** `researcher` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,424 **Coût :** $0.00894
- **Résultat :** # Architecture du Claude Ecosystem — Résumé Le **Claude Ecosystem** est un système d'orchestration d'IA modulaire, à plusieurs couches, conçu pour coordonner des agents, gérer la mémoire et exécuter des tâches de façon structurée et extensible. --- ## Couches principales | Couche | Rôle | |---|---| | **Vis …

### Donner un résumé de l'architecture du Claude Ecosystem.
- **Heure :** 2026-05-27 19:03:35
- **Agent:** `researcher` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,390 **Coût :** $0.00855
- **Résultat :** # Architecture du Claude Ecosystem — Résumé Le **Claude Ecosystem** est un système d'orchestration d'IA modulaire, à plusieurs couches, conçu pour coordonner des agents, gérer la mémoire et exécuter des tâches de façon structurée et extensible. --- ## Couches principales | Couche | Rôle | |---|---| | **Vis …

### Chercher les derniers développements, les faits clés et les avis d'experts
- **Heure :** 2026-05-27 21:35:24
- **Agent:** `researcher` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,070 **Coût :** $0.00676
- **Résultat :** # Demande de recherche — sujet non précisé ## Réponse directe Aucun sujet précis n'a été fourni, et je ne peux pas faire de recherche web en ce moment à cause d'une limite du système. --- ## État du système | Composant | État | |-----------|---- …

### Chercher les derniers développements, les faits clés et les avis d'experts
- **Heure :** 2026-05-27 21:35:26
- **Agent:** `researcher` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,137 **Coût :** $0.00777
- **Résultat :** # Demande de recherche — sujet non précisé ## Réponse directe Aucun sujet précis n'a été fourni, et je ne peux pas faire de recherche utile sans sujet. La recherche web en direct est aussi indisponible d'après le contexte. --- ## État du système | Composant | État …

### Chercher les derniers développements, les faits clés et les avis d'experts
- **Heure :** 2026-05-27 21:35:39
- **Agent:** `researcher` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,251 **Coût :** $0.00871
- **Résultat :** # Demande de recherche — sujet non précisé + limite du système ## Réponse directe Aucun sujet précis n'a été fourni, et la recherche web en direct est indisponible à cause d'un circuit ouvert (en échec). --- ## Deux points à traiter ### 1. Sujet manquant …

### Chercher les derniers développements, les faits clés et les avis d'experts
- **Heure :** 2026-05-27 21:35:51
- **Agent:** `researcher` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,182 **Coût :** $0.00765
- **Résultat :** ## Limite du système Je dois être transparent avant de continuer : d'après le contexte, **le circuit de recherche web est en échec (ouvert)**, donc **la recherche web en direct est indisponible**. Je ne peux ni obtenir d'informations récentes ni vérifier les sources actuelles. De plus, **a …

### Chercher les derniers développements, les faits clés et les avis d'experts
- **Heure :** 2026-05-27 21:36:00
- **Agent:** `researcher` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,175 **Coût :** $0.00754
- **Résultat :** ## Limite du système Je dois être transparent dès le départ : **aucun sujet précis n'a été fourni**, et le contexte indique que **la recherche web en direct est actuellement indisponible** (circuit ouvert, en échec). --- ## Ce que je peux encore faire …

### Donner un résumé de l'architecture du Claude Ecosystem.
- **Heure :** 2026-05-27 21:36:46
- **Agent:** `researcher` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,422 **Coût :** $0.00903
- **Résultat :** # Architecture du Claude Ecosystem — Résumé Le **Claude Ecosystem** est un système d'orchestration d'IA modulaire, à plusieurs couches, conçu pour coordonner des agents, gérer la mémoire et exécuter des tâches de façon structurée et extensible. --- ## Couches principales | Couche | Rôle | |---|---| | **Vis …

### Donner un résumé de l'architecture du Claude Ecosystem.
- **Heure :** 2026-05-27 21:37:23
- **Agent:** `researcher` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,387 **Coût :** $0.00865
- **Résultat :** # Architecture du Claude Ecosystem — Résumé Le **Claude Ecosystem** est un système d'orchestration d'IA modulaire, à plusieurs couches, conçu pour coordonner des agents, gérer la mémoire et exécuter des tâches de façon structurée et extensible. --- ## Couches principales | Couche | Rôle | |---|---| | **Vis …

### [OK] déclenchement automatique : repo_scout
- **Heure :** 2026-06-25 17:11:15
- **Agent:** `repo-scout` `gpt-4o`
- **État :** terminé
- **Tokens :** 2,873 **Coût :** $0.00832
- **Résultat :** Hypothèses : 1. La tâche consiste à parcourir des dépôts GitHub pour trouver de nouvelles méthodes et des changements d'API utiles au Claude Ecosystem. 2. Le résultat doit être écrit dans VAULT/Knowledge/ sous forme de résumé. 3. Il faut évaluer chaque dépôt selon ses étoiles, son activité récente, sa licence …

### [OK] déclenchement automatique : repo_scout
- **Heure :** 2026-07-12 17:52:46
- **Agent:** `repo-scout` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 0 **Coût :** $0.00000
- **Résultat :** Erreur de la boucle d'outils : Error code: 400 - {'type': 'error', 'error': {'type': 'invalid_request_error', 'message': 'Your credit balance is too low to access the Anthropic API. Please go to Plans & Billing to upgrade or purchase credits.'}, 'request_id': 'req_011CcxS1yhE2gSy1eHjgPsQa'}

### [OK] Recherche de compétences
- **Heure :** 2026-07-20 14:39:05
- **Agent:** `researcher` `claude-haiku-4-5-20251001`
- **État :** terminé
- **Tokens :** 0 **Coût :** $0.00000
- **Résultat :** Erreur de la boucle d'outils : Error code: 400 - {'type': 'error', 'error': {'type': 'invalid_request_error', 'message': 'Your credit balance is too low to access the Anthropic API. Please go to Plans & Billing to upgrade or purchase credits.'}, 'request_id': 'req_011CdDKjP7GfeaoUHXVJCz3T'}
