<!-- Last updated 2026-05-15: ADR-012 and ADR-013 added -->

> Cette note garde le *pourquoi* des principaux choix techniques faits pendant la construction du Claude Ecosystem.
> Chaque décision a été prise volontairement. Comprendre le raisonnement évite qu'un changement bien intentionné supprime plus tard une contrainte qui avait une bonne raison d'exister.

---

## ADR-001 : SQLite plutôt que PostgreSQL pour les bases du budget, des approbations et du planificateur

**Date** : 2026-04-29
**État** : acceptée

**Décision** : les trois bases (budget.db, gates.db, scheduler/jobs.db) utilisent SQLite, pas un serveur de base de données complet.

**Raison** : l'écosystème tourne sur une seule machine Windows, pour une seule personne. SQLite ne demande ni installation, ni processus permanent, ni réseau, et ses fichiers survivent aux redémarrages. Le volume d'écriture (quelques centaines de lignes par jour) est très loin de ses limites.

**Autres options étudiées** : PostgreSQL (ajoute un service permanent et une gestion des connexions), Redis (rapide, mais volatil sans configuration, et un service de plus à gérer).

**Conséquences** : pas d'accès simultané depuis plusieurs machines. Si le système s'étend un jour à plusieurs, cette décision sera à revoir.

---

## ADR-002 : file par priorité en mémoire plutôt que Redis ou Celery

**Date** : 2026-04-26
**État** : acceptée

**Décision** : la file des tâches (`PriorityTaskQueue`) est un `deque` Python en mémoire, pas un service de messages externe.

**Raison** : Redis et Celery ajoutent une complexité (services, connexions, conversion des données) qui ne se justifie pas pour une seule machine et une seule personne. La file en mémoire est plus rapide (pas de réseau), plus simple à déboguer et toujours disponible. Les tâches perdues lors d'une panne sont consignées dans le fichier d'échecs (`logs/dlq.jsonl`) et peuvent être récupérées.

**Autres options étudiées** : Redis/Celery (distribués, résistants aux pannes), RabbitMQ (disproportionné).

**Conséquences** : l'état de la file est perdu si l'orchestrateur tombe. La file d'échecs limite ce problème. Compromis accepté.

---

## ADR-003 : ChromaDB plutôt que Pinecone ou Weaviate pour les vecteurs

**Date** : 2026-04-28
**État** : acceptée

**Décision** : ChromaDB tourne en local, sur le disque. Pas de base vectorielle dans le cloud.

**Raison** : rester en local signifie aucun coût d'API pour les recherches, aucune donnée envoyée à des tiers et aucune dépendance à un service externe. Le `PersistentClient` de ChromaDB écrit sur le disque et survit aux redémarrages. À l'échelle de l'historique d'une seule personne, ses performances sont les mêmes que celles d'une solution cloud.

**Autres options étudiées** : Pinecone (cloud seulement, payant à grande échelle), Weaviate (hébergeable, mais plus complexe), Qdrant (bonne option, ChromaDB choisi en premier).

**Conséquences** : les vecteurs sont stockés en local. Si le disque tombe en panne, ils sont perdus (mais peuvent être reconstruits depuis les fichiers). Pas d'extension à plusieurs machines.

---

## ADR-004 : bibliothèque standard seulement pour les notifications Telegram

**Date** : 2026-05-14
**État** : acceptée

**Décision** : l'envoi Telegram (`notifier/telegram.py`) utilise `urllib.request`, fourni avec Python, au lieu de `python-telegram-bot`.

**Raison** : `python-telegram-bot` est une grosse dépendance (asynchrone, ~40 dépendances indirectes) à installer, mettre à jour et gérer. L'API de Telegram est un simple échange de JSON en HTTPS. Avec `urllib.request`, l'envoi ne dépend de rien et fonctionne dans tout environnement Python sans `pip install`.

**Autres options étudiées** : `python-telegram-bot` (complet mais lourd), `httpx` (plus léger, mais une dépendance quand même), `requests` (courant, mais une dépendance quand même).

**Conséquences** : code HTTP plus long, conversion JSON à la main. Le rythme et les doublons sont gérés à la main (1.2s minimum entre deux envois, 300s de mémoire des doublons).

---

## ADR-005 : NSSM pour le service Windows

**Date** : 2026-05-14
**État** : acceptée

**Décision** : le watchdog de l'orchestrateur est enregistré comme service Windows avec NSSM (Non-Sucking Service Manager), avec le Planificateur de tâches en secours.

**Raison** : Windows ne permet pas de lancer simplement un script Python comme service. NSSM transforme n'importe quel programme en vrai service Windows, avec relance automatique, journaux stdout/stderr et variables d'environnement. C'est un outil connu et fiable.

**Autres options étudiées** : le Planificateur de tâches seul (marche, mais relance moins bien), `ServiceFramework` de `pywin32` (demande un code de service particulier), Docker (ajoute le poids d'un conteneur).

**Conséquences** : NSSM s'installe à part. Le script d'installation (`setup/install_service.ps1`) vérifie sa présence et utilise le Planificateur de tâches s'il manque.

---

## ADR-006 : plafonds de budget — $1/jour, $15/mois, $0.50/pipeline

**Date** : 2026-04-28
**État** : acceptée

**Décision** : trois plafonds stricts appliqués par BudgetGuard : $1.00 par jour, $15.00 par mois, $0.50 par pipeline.

**Raison** :
- $1/jour : le budget quotidien d'un étudiant pour des outils d'IA. Assez serré pour prendre l'habitude de penser au coût.
- $15/mois : garde la dépense totale sous le prix d'un abonnement Netflix pendant le développement.
- $0.50/pipeline : empêche un long pipeline qui s'emballe de consommer tout le budget du jour.

Les trois valeurs se règlent par des variables d'environnement (`DAILY_CAP`, `MONTHLY_CAP`, `PIPELINE_CAP`) et peuvent augmenter une fois l'usage mieux connu.

**Autres options étudiées** : aucun plafond (risqué), plafonds par agent seulement (ne protège pas le total), alerte sans blocage (pas assez dissuasif).

**Conséquences** : certaines tâches utiles peuvent être bloquées en cours de journée. Une adresse de dérogation (`POST /budget/override`) existe pour les exceptions voulues.

---

## ADR-007 : seuils d'évaluation — PASS >= 22, WARN 15-21, FAIL < 15

**Date** : 2026-05-04
**État** : acceptée

**Décision** : les résultats sont notés sur 25 (5 dimensions × 5 points). PASS demande >= 22, WARN va de 15-21, FAIL est en dessous de 15.

**Raison** : 22/25 signifie au moins 4 en moyenne sur chaque dimension, donc un vrai bon résultat. Le seuil WARN de 15 points est volontairement indulgent, pour ne pas exclure de la mémoire RAG des résultats utiles mais imparfaits. Seuls les résultats clairement mauvais (moins de 15) en sont écartés.

**Modèle utilisé pour l'évaluation** : Claude Haiku, environ $0.0002 par évaluation. Pour 1000 tâches par mois, cela coûte ~$0.20, ce qui est négligeable à côté des tâches elles-mêmes.

**Conséquences** : les résultats FAIL n'entrent pas dans la mémoire RAG et ne comptent pas comme des succès. Les résultats WARN y entrent, mais sont signalés. Une alerte part quand le taux de réussite passe sous 85% sur au moins 10 exécutions.

---

## ADR-008 : ports des agents (8770-8780)

**Date** : 2026-04-28
**État** : acceptée

**Décision** : les 11 agents du réseau occupent les ports 8770-8780, à la suite. L'orchestrateur est sur 8765, le tableau de bord sur 8766.

**Raison** : la plage 8700-8900 évite les ports de développement courants (3000, 5000, 8000, 8080, 8443) et les ports réservés. Une attribution à la suite rend la liste simple et prévisible. Le numéro indique l'agent (8770 = architect, 8771 = coder, etc.).

**Conséquences** : ces ports doivent être libres sur la machine. En cas de conflit, il faut modifier `agents.yaml` et la configuration du watchdog.

---

## ADR-009 : durée de suppression des doublons Telegram — 300 secondes

**Date** : 2026-05-14
**État** : acceptée

**Décision** : un message Telegram identique n'est pas envoyé si le même texte est parti dans les 300 dernières secondes (5 minutes).

**Raison** : certaines situations (budget presque atteint, instructions moins efficaces) peuvent se répéter en quelques secondes. Sans cette règle, un court pic de coût produirait des dizaines d'alertes identiques et rendrait le téléphone inutilisable. 5 minutes, c'est assez court pour que les vrais problèmes récurrents soient encore signalés.

**Conséquences** : une situation identique mais réellement nouvelle dans les 5 minutes sera ignorée en silence. C'est un compromis acceptable.

---

## ADR-010 : seuils du disjoncteur — 5 échecs pour ouvrir, 60 secondes pour réessayer

**Date** : 2026-04-26
**État** : acceptée

**Décision** : le disjoncteur de chaque agent s'ouvre après 5 échecs de suite et tente une reprise après 60 secondes.

**Raison** : 5 échecs écartent les erreurs passagères tout en repérant vite un vrai problème. 60 secondes laissent au fournisseur le temps de se remettre d'une limite ou d'une courte panne. Ce sont les valeurs par défaut de Netflix Hystrix, largement éprouvées en production.

**Conséquences** : un agent qui échoue sans cesse est suspendu au moins 60 secondes à chaque cycle. Les contrôles du watchdog ajoutent une reprise au niveau du processus.

---

## ADR-011 : agents internes par défaut, réseau HTTP au choix

**Date** : 2026-04-28
**État** : acceptée

**Décision** : avec `USE_HTTP_MESH=false` (par défaut), tous les agents tournent comme des threads dans l'orchestrateur. Avec `USE_HTTP_MESH=true`, ils tournent comme des processus FastAPI séparés, sur leurs propres ports.

**Raison** : des threads internes sont plus simples à développer, déboguer et lancer : ni ports, ni réseau, ni ordre de démarrage. Le réseau HTTP est plus propre et permet de dimensionner et déployer chaque agent, mais il est plus complexe à exploiter. Le choix laisse le développement avancer sans ce poids, avec un passage simple le moment venu.

**Conséquences** : en mode interne, un agent qui tombe ne peut pas être isolé proprement (il faut relancer tout l'orchestrateur). En mode HTTP, le watchdog peut relancer chaque agent séparément.

**Note de sécurité (correction S1, 2026-04-29)** : quand le réseau tourne, tous les serveurs d'agents écoutent sur `127.0.0.1` (la machine seulement), pas sur `0.0.0.0`. C'est maintenant la règle. Voir les notes internes pour le rapport d'incident.

---

## ADR-012 : Claude Haiku pour noter les évaluations

**Date** : 2026-05-04
**État** : acceptée

**Décision** : l'agent d'évaluation utilise Claude Haiku (`claude-haiku-4-5`), pas Sonnet ni Opus.

**Raison** : évaluer est une tâche structurée et répétitive : lire un résultat, remplir 5 notes en JSON. Cela ne demande pas de raisonnement approfondi. Haiku le fait en moins de 3 secondes pour environ $0.0002. Pour 1,000 tâches par mois, cela coûte à peu près $0.20, une part négligeable du total. Sonnet ($0.003/évaluation) ou Opus ($0.08/évaluation) ajouteraient $3–$80/mois sans gain mesurable pour une note selon une grille.

**Autres options étudiées** : Sonnet (coût inutile), Opus (très disproportionné), aucun modèle (fonctionnement à l'aveugle, refusé).

**Conséquences** : si la grille devient plus fine (raisonnement en plusieurs étapes), ce choix sera à revoir. La grille actuelle à 5 dimensions est tout à fait à la portée de Haiku.

---

## ADR-013 : agents soumis à approbation par défaut — researcher et analyst

**Date** : 2026-04-28
**État** : acceptée

**Décision** : par défaut, `GATE_AGENT_WHITELIST` vaut `"researcher,analyst"`. Les tâches de ces deux agents demandent l'approbation d'une personne quand leur coût estimé dépasse `GATE_COST_THRESHOLD` ($0.25).

**Raison** : ces deux agents travaillent avec des données externes ou fournies par l'utilisateur. Le researcher récupère du contenu web (pas forcément fiable) ; l'analyst peut traiter des données sensibles. Demander une approbation pour leurs tâches les plus chères garantit qu'une personne vérifie l'intention avant une dépense ou une exposition importante. Les agents architect, coder, tester et devops sont considérés comme fiables par défaut, car leurs tâches sont autonomes et leurs sources internes.

**Autres options étudiées** : aucune liste (tous les agents bloqués : trop d'interruptions), approbation pour tous (impraticable en autonomie), blocage selon le coût seulement (ignore le risque propre à chaque agent).

**Conséquences** : on peut modifier la liste avec la variable `GATE_AGENT_WHITELIST`. Une valeur vide désactive le blocage par type d'agent (le blocage par coût reste actif).
