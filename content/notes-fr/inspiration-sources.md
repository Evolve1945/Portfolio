> Des fonctions des grandes plateformes d'IA à étudier et à adapter pour le Claude Ecosystem. Chaque entrée dit : de quoi il s'agit, comment cela fonctionne en un paragraphe, où le trouver et à quel composant de l'écosystème cela correspond.
>
> **Utilisation avec Perplexity :** copier le nom de la fonction et la ligne « Requête Perplexity » dans Perplexity pour obtenir une documentation, des prix et des exemples à jour.

---

## Comment se repérer dans cette note

| Section | Entreprises |
|---|---|
| [Apple Intelligence](#apple-intelligence) | Foundation Models, Semantic Index, Private Cloud Compute, App Intents |
| [Amazon / AWS](#amazon--aws) | Bedrock Agents, Knowledge Bases, Guardrails, Step Functions, Secrets Manager |
| [OpenAI Platform](#openai-platform) | Structured Outputs, Batch API, Code Interpreter, Threads/Runs, Response API |
| [Google / DeepMind](#google--deepmind) | Vertex AI, Grounding, Gemini, Agent2Agent, NotebookLM |
| [Microsoft / Azure](#microsoft--azure) | Semantic Kernel, AutoGen, Azure AI Search, Key Vault, Content Safety |
| [Meta / Open Source](#meta--open-source) | Llama, FAISS, React Flow, PyTorch |
| [AI Infrastructure Tools](#ai-infrastructure-tools) | LangSmith, E2B, Tavily, Langfuse, Pinecone, Modal |
| [Original Repos](#original-repos) | Dépôts d'orchestration pour Claude Code |

---

## Apple Intelligence

> **Pourquoi étudier Apple :** le meilleur apprentissage automatique sur l'appareil, un calcul dans le cloud qui protège la vie privée et un routage structuré des intentions. Le classement des intentions et le calcul privé concernent directement la façon dont l'écosystème dirige les tâches et protège les données.

---

### Foundation Models Framework
**De quoi il s'agit :** l'outil d'Apple pour utiliser un modèle de langage sur l'appareil dans les applications iOS/macOS. Fourni avec un modèle de 3B paramètres qui tourne entièrement sur l'appareil, sans appel réseau.
**Fonctionnement :** Foundation Models propose une API Swift qui permet à toute application de produire du texte, de résumer et d'extraire des données en local. Le modèle tourne dans une zone sécurisée et les résultats ne quittent jamais l'appareil. Les Adapters d'Apple permettent d'ajuster le comportement avec de petits adaptateurs LoRA par tâche, sans toucher au modèle de base.
**Usage dans l'écosystème :** un modèle pour le secours local (tâche 32 — Ollama). L'idée d'un « adaptateur par type de tâche » correspond à un réglage par agent. La logique de choix entre l'appareil et le cloud peut être reprise telle quelle.
**Où le trouver :** Apple Developer Documentation, Foundation Models | WWDC 2025, session « Meet Foundation Models framework »
**Requête Perplexity :** `Apple Foundation Models framework on-device LLM Swift API 2025`

---

### Semantic Index
**De quoi il s'agit :** l'index d'Apple, à l'échelle du système, qui comprend le sens et les liens entre tous les contenus de l'appareil : photos, messages, documents, calendrier, courrier.
**Fonctionnement :** un processus en arrière-plan ajoute sans cesse les nouveaux contenus à une base vectorielle locale. Quand on pose une question en langage courant, Semantic Index cherche dans toutes les sources à la fois. L'index est entièrement sur l'appareil et chiffré. Aucun contenu n'est envoyé aux serveurs d'Apple pour l'indexation.
**Usage dans l'écosystème :** le modèle exact pour la surveillance du coffre et la recherche dans plusieurs collections du pipeline RAG. « Tout ajouter en continu » et « interroger toutes les collections à la fois », c'est ce qu'il faut pour Obsidian, le code et les événements. Le chiffrement sur l'appareil éclaire la façon de protéger ChromaDB.
**Où le trouver :** WWDC 2025, « What's new in App Intents » | page de présentation d'Apple Intelligence
**Requête Perplexity :** `Apple Intelligence Semantic Index how it works on-device vector search`

---

### Private Cloud Compute (PCC)
**De quoi il s'agit :** le système d'Apple pour exécuter un modèle côté serveur en protégeant la vie privée. Il traite les demandes trop complexes pour l'appareil sans exposer les données aux équipes d'Apple.
**Fonctionnement :** quand une demande dépasse les capacités de l'appareil, elle va vers des serveurs Apple Silicon avec un système renforcé, sans stockage durable ni accès pour les opérateurs. Le serveur signe chaque réponse avec une attestation d'exécution dans un environnement vérifié. Apple publie le code de PCC pour que des chercheurs indépendants l'examinent. Les demandes sont chiffrées de bout en bout et supprimées après le calcul.
**Usage dans l'écosystème :** inspiration pour le modèle de confiance (tâche 91). L'échelle « INTERNAL / CLOUD_VERIFIED / EXTERNAL » correspond à notre classement INTERNAL / EXTERNAL / UNKNOWN. Le principe d'attestation est à étudier pour l'accès distant prévu (tâche 19 — Tailscale).
**Où le trouver :** security.apple.com/private-cloud-compute | session de la WWDC 2025 sur l'infrastructure d'Apple Intelligence
**Requête Perplexity :** `Apple Private Cloud Compute architecture security attestation 2025`

---

### App Intents / routage structuré des intentions
**De quoi il s'agit :** l'outil d'Apple pour définir des actions structurées et typées, que Siri, Raccourcis et Apple Intelligence peuvent diriger vers la bonne fonction d'une application.
**Fonctionnement :** les développeurs définissent des structures `AppIntent` avec des paramètres typés et des phrases en langage courant. Quand on dit quelque chose, le système classe l'intention (ce que l'on veut faire) et extrait les éléments (qui, quoi, quand) dans la structure, puis la transmet à l'application. Une fois l'intention classée, le routage est déterministe : le modèle ne peut pas inventer l'action à faire.
**Usage dans l'écosystème :** le modèle direct de la couche de planification manquante. Au lieu de demander au modèle de « deviner » ce que l'on veut, un classement structuré associe l'objectif à des types `Intent` (ResearchTask, CodeTask, MemoryTask, etc.) avec des paramètres typés. L'exécuteur DAG existe déjà : il ne lui manque que ces intentions typées.
**Où le trouver :** developer.apple.com/documentation/appintents | WWDC 2023, « Dive into App Intents »
**Requête Perplexity :** `Apple App Intents framework architecture structured intent classification`

---

### Writing Tools (API de réécriture structurée)
**De quoi il s'agit :** une transformation de texte disponible dans tout le système, pour réécrire, résumer, corriger et ajuster le ton d'un texte sélectionné dans n'importe quelle application.
**Fonctionnement :** un petit modèle sur l'appareil fait les réécritures rapides ; le modèle dans le cloud traite les transformations complexes. Le résultat est une comparaison que l'on accepte ou refuse, et l'original est toujours conservé. Apple l'ouvre aux autres applications avec l'API `WritingToolsCoordinator`.
**Usage dans l'écosystème :** un modèle pour la vue Corrections et l'évolution des instructions. Quand un résultat est faux et qu'on le corrige, il faut garder l'original et la correction sous forme de comparaison (pas seulement la correction), pour que la boucle d'évaluation apprenne exactement ce qui a changé et pourquoi.
**Où le trouver :** WWDC 2025, « Add Writing Tools to your app » | developer.apple.com/documentation/uikit/uiwritingtoolscoordinator
**Requête Perplexity :** `Apple Writing Tools API WritingToolsCoordinator integration 2025`

---

## Amazon / AWS

> **Pourquoi étudier AWS :** l'infrastructure d'agents IA la plus mûre en production. Bedrock Agents, Knowledge Bases et Guardrails sont les équivalents directs de ce que nous construisons : à étudier comme référence.

---

### Amazon Bedrock Agents
**De quoi il s'agit :** un service géré d'orchestration de plusieurs agents. On définit des agents avec des actions, des bases de connaissances et des garde-fous ; Bedrock gère la boucle de raisonnement, les appels d'outils, l'état de session et le choix du modèle.
**Fonctionnement :** un agent est défini par des instructions système, des Action Groups (fonctions Lambda qu'il peut appeler) et, en option, des bases de connaissances. À l'arrivée d'une tâche, Bedrock lance une boucle de type ReAct : raisonner, choisir une action, appeler la fonction, observer le résultat, raisonner à nouveau, jusqu'à la fin ou l'épuisement du budget de tokens. L'état de session est conservé dans DynamoDB. En mode multi-agents, un superviseur répartit le travail entre des agents spécialisés.
**Usage dans l'écosystème :** les Action Groups correspondent à la boucle d'appels d'outils à construire dans `agent_server._execute()`. Le superviseur et ses spécialistes correspondent au planificateur. Étudier le format des demandes et réponses de l'API Bedrock Agents pour voir comment Amazon structure les entrées et sorties d'outils.
**Où le trouver :** docs.aws.amazon.com/bedrock/latest/userguide/agents.html | AWS re:Invent 2024, « Agentic AI on Amazon Bedrock »
**Requête Perplexity :** `Amazon Bedrock Agents architecture Action Groups multi-agent orchestration 2024`

---

### Amazon Bedrock Knowledge Bases
**De quoi il s'agit :** un pipeline RAG géré. On lui donne des documents (S3, Confluence, SharePoint, web), il les découpe, calcule les empreintes, les stocke et propose une API de recherche.
**Fonctionnement :** on désigne une source de données ; Bedrock gère le découpage (fixe, hiérarchique, par le sens), le modèle d'embedding (Titan, Cohere) et la base vectorielle (OpenSearch, Pinecone, pgvector). Au moment de la demande, il combine recherche vectorielle et par mots-clés, avec un reclassement facultatif. Un filtre par métadonnées permet de limiter la recherche à certains types de documents ou à une période.
**Usage dans l'écosystème :** notre pipeline RAG (tâche 22) fait la même chose. Étudier les méthodes de découpage de Bedrock, surtout le découpage hiérarchique (un grand extrait pour le contexte, un petit pour la précision), et les appliquer à ChromaDB. Le filtre par métadonnées est à ajouter à nos recherches.
**Où le trouver :** docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base.html
**Requête Perplexity :** `Amazon Bedrock Knowledge Bases hierarchical chunking hybrid search RAG architecture`

---

### Amazon Bedrock Guardrails
**De quoi il s'agit :** une couche de sécurité entre l'utilisateur et tout modèle Bedrock. Elle bloque les sujets dangereux, masque les données personnelles, détecte les injections, limite les sujets et écarte les citations inventées.
**Fonctionnement :** les garde-fous forment un ensemble de détecteurs indépendants (sujets, contenu, mots, données personnelles, ancrage, attaques). Chaque demande et chaque réponse passe par tous. Un contenu bloqué renvoie un message de remplacement réglable. Le contrôle d'ancrage compare la réponse aux extraits RAG et signale les affirmations que les sources ne soutiennent pas.
**Usage dans l'écosystème :** le modèle direct de notre couche de sécurité (tâches 85–91). Le « prompt attack detector » est la version de production de notre `sanitize_external_content()`. Le contrôle d'ancrage est la validation du résultat. Le masquage des données personnelles est notre masquage des secrets. Étudier l'API Guardrails pour organiser cela en une chaîne de contrôles plutôt qu'en expressions régulières dispersées.
**Où le trouver :** docs.aws.amazon.com/bedrock/latest/userguide/guardrails.html | blog AWS, « Detect and block prompt attacks with Amazon Bedrock Guardrails »
**Requête Perplexity :** `Amazon Bedrock Guardrails prompt injection detection grounding check PII redaction`

---

### AWS Step Functions
**De quoi il s'agit :** un orchestrateur visuel sans serveur. On définit des pipelines comme des machines à états en JSON/YAML ; Step Functions gère les nouvelles tentatives, les erreurs, les branches parallèles et l'historique.
**Fonctionnement :** chaque état est une tâche (Lambda, ECS, Bedrock, etc.), un choix (condition), un parallèle (répartition) ou une attente. Les transitions sont décrites en JSON, avec un filtrage des entrées et sorties entre les états. L'historique peut être interrogé et visualisé. Deux formes : Express Workflows (courts, en grand nombre) et Standard Workflows (longs, exécutés exactement une fois).
**Usage dans l'écosystème :** ce vers quoi notre exécuteur DAG (`orchestrator/dag/`) devrait tendre. Étudier le schéma JSON des machines à états : il est plus éprouvé que notre format YAML. Le filtrage des entrées et sorties entre états (ResultSelector, ResultPath, OutputPath) manque à notre modèle actuel.
**Où le trouver :** docs.aws.amazon.com/step-functions/ | guide du développeur AWS Step Functions
**Requête Perplexity :** `AWS Step Functions state machine JSON schema input output filtering parallel execution`

---

### AWS Secrets Manager
**De quoi il s'agit :** un coffre de secrets géré, avec renouvellement automatique, versions, accès entre comptes et permissions IAM fines.
**Fonctionnement :** les secrets sont chiffrés avec KMS, et chacun a un historique de versions. L'accès passe par des règles IAM : on donne à un rôle Lambda/ECS précis le droit de lire un secret précis. Le renouvellement est automatisé par des fonctions Lambda. L'application ne connaît pas la clé à l'avance : elle demande le secret par son ARN et reçoit la version actuelle.
**Usage dans l'écosystème :** l'architecture de production pour la tâche 88 (isolation des secrets). Notre méthode actuelle (fichier `.env`) convient à un développeur seul, mais il faut prévoir de pouvoir déplacer les identifiants dans un coffre géré. Donner à un service précis l'accès à un secret précis correspond à nos contrats d'agents (researcher reçoit BRAVE_API_KEY, coder reçoit GITHUB_TOKEN, etc.).
**Où le trouver :** docs.aws.amazon.com/secretsmanager/
**Requête Perplexity :** `AWS Secrets Manager automatic rotation application integration best practices`

---

### Amazon SQS (Simple Queue Service)
**De quoi il s'agit :** une file de messages gérée, avec livraison garantie, délai de visibilité, file d'échecs et ordre FIFO.
**Fonctionnement :** des producteurs envoient des messages, des consommateurs les lisent et les traitent. Chaque message a un délai de visibilité : s'il n'est pas supprimé à temps, il redevient visible pour un autre consommateur. Un message qui échoue N fois passe automatiquement dans une file d'échecs. Les files FIFO garantissent une seule livraison et un ordre strict dans un groupe.
**Usage dans l'écosystème :** notre `PriorityTaskQueue` et notre `DeadLetterQueue`, en mémoire, devraient un jour s'appuyer sur SQS (ou un équivalent local comme Redis Streams) pour survivre aux redémarrages. Le délai de visibilité est à reprendre : quand une tâche est « en cours », la rendre invisible aux autres pendant `timeout_s` secondes, pour que deux workers ne prennent pas la même.
**Où le trouver :** docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/
**Requête Perplexity :** `Amazon SQS FIFO queue dead letter queue visibility timeout architecture patterns`

---

### Amazon CloudWatch (mesures, journaux, alarmes)
**De quoi il s'agit :** une plateforme d'observation complète : journaux structurés, mesures dans le temps, traces distribuées (avec X-Ray) et alarmes par seuil avec réparation automatique.
**Fonctionnement :** les applications envoient mesures et événements par le SDK CloudWatch. Logs Insights permet des requêtes proches du SQL sur des pétaoctets de journaux en quelques secondes. CloudWatch Synthetics simule des utilisateurs pour repérer les pannes silencieuses. Les alarmes envoient des notifications SNS ou lancent une réparation (redémarrer, agrandir, revenir en arrière) quand un seuil est dépassé.
**Usage dans l'écosystème :** notre observation (événements JSONL, mesures par agent, état des disjoncteurs) devrait proposer une adresse `/metrics` compatible avec Prometheus. Étudier les calculs de CloudWatch pour obtenir des mesures dérivées (taux de réussite, latence p99, coût par tâche) à partir de simples compteurs.
**Où le trouver :** docs.aws.amazon.com/cloudwatch/ | guide des bonnes pratiques d'observation AWS
**Requête Perplexity :** `Amazon CloudWatch structured logging metrics alarms architecture best practices`

---

### AWS Lambda + architecture par événements
**De quoi il s'agit :** du calcul sans serveur, où des fonctions sont déclenchées par des événements (HTTP, message de file, dépôt S3, horaire). On paie à l'exécution.
**Fonctionnement :** une fonction Lambda s'exécute avec une mémoire et un délai fixes. Des sources d'événements (API Gateway, SQS, EventBridge, S3) la déclenchent. EventBridge est un bus central où des services publient des événements et où d'autres s'abonnent avec des filtres. Producteurs et consommateurs sont ainsi totalement séparés.
**Usage dans l'écosystème :** le principe d'EventBridge est la version de production de notre synchronisation `emit_event()` vers le tableau de bord. Au lieu d'appeler directement l'API du tableau de bord, l'orchestrateur devrait publier des événements structurés sur un bus local ; le tableau de bord, le bot Discord, l'écriture Obsidian et le RAG s'y abonneraient séparément. Le lien trop étroit entre orchestrateur et tableau de bord disparaît.
**Où le trouver :** docs.aws.amazon.com/lambda/ | docs.aws.amazon.com/eventbridge/
**Requête Perplexity :** `AWS EventBridge event-driven architecture decoupling microservices patterns`

---

## OpenAI Platform

> **Pourquoi étudier OpenAI :** l'API d'IA la plus utilisée. Son modèle Threads/Runs, les Structured Outputs et la Batch API résolvent de vrais problèmes de production que nous rencontrerons. Ses erreurs (l'Assistants API abandonnée au profit de la Response API) montrent aussi ce qu'il ne faut pas construire.

---

### Structured Outputs (respect d'un schéma JSON)
**De quoi il s'agit :** une sortie JSON garantie, conforme exactement au schéma fourni. Aucune erreur de lecture, aucun nom de champ inventé.
**Fonctionnement :** on passe un objet `response_format` contenant un schéma JSON. Le décodage contraint d'OpenAI garantit que chaque token produit est valide pour ce schéma. Le modèle ne peut pas produire une réponse qui le viole : c'est imposé au moment de choisir chaque token, pas par une correction après coup. Accepte les objets imbriqués, énumérations, tableaux, champs obligatoires et schémas récursifs.
**Usage dans l'écosystème :** essentiel pour le planificateur. Au lieu de demander au modèle de « découper la tâche » en espérant un JSON lisible, garantir le format du plan. Essentiel aussi pour les contrats d'agents : les résultats devraient être vérifiés par un schéma, pas lus dans un texte libre. L'API d'Anthropic offre la même fonction (`tool_use` ou `json_mode`).
**Où le trouver :** platform.openai.com/docs/guides/structured-outputs | exemples de l'OpenAI Cookbook
**Requête Perplexity :** `OpenAI Structured Outputs JSON schema enforcement constrained decoding how it works`

---

### Batch API (traitement groupé asynchrone)
**De quoi il s'agit :** envoyer jusqu'à 50,000 demandes dans un fichier JSONL et recevoir les résultats sous 24 heures, avec 50% de réduction.
**Fonctionnement :** on envoie un fichier `.jsonl` dont chaque ligne est une demande complète avec son identifiant. OpenAI traite le lot aux heures creuses, puis fournit un fichier de résultats à télécharger, rangés par identifiant. Utile pour ajouter de grands ensembles de documents, lancer des évaluations sur beaucoup de cas ou tout travail qui n'est pas urgent.
**Usage dans l'écosystème :** l'examen du coffre et l'indexation du code par le RAG. Au lieu d'ajouter les notes Obsidian une par une (méthode actuelle), les regrouper en un seul travail à moitié prix. Utile aussi pour la boucle d'évaluation (tâche 89) : juger toutes les tâches passées pendant la nuit.
**Où le trouver :** platform.openai.com/docs/guides/batch
**Requête Perplexity :** `OpenAI Batch API JSONL async inference 50% discount embedding use cases`

---

### Threads et Runs API (conversations avec état)
**De quoi il s'agit :** une conversation conservée côté serveur. Un Thread est une conversation en cours ; un Run est une exécution dans ce thread.
**Fonctionnement :** on crée un Thread une fois et on y ajoute des Messages. Un Run exécute le modèle sur l'état actuel et gère les appels d'outils par une pause `requires_action`, pendant laquelle votre code lance l'outil et renvoie le résultat. OpenAI conserve toute la conversation et la retrouve à chaque Run : pas de fenêtre de contexte à gérer soi-même. Plusieurs Runs peuvent se suivre dans un même Thread.
**Usage dans l'écosystème :** un modèle pour l'état durable d'une session d'agent. Aujourd'hui, le système perd la « mémoire » d'un agent entre deux tâches. Le modèle des Threads peut guider l'agent mémoire : chaque projet aurait son équivalent d'un Thread, stocké dans Obsidian et le RAG, et chaque nouvelle tâche reprendrait au dernier Message.
**Où le trouver :** platform.openai.com/docs/api-reference/threads
**Requête Perplexity :** `OpenAI Threads Runs API stateful agent conversation persistent context`

---

### Code Interpreter (exécution isolée)
**De quoi il s'agit :** un environnement Python isolé où un modèle peut écrire et exécuter du code, avec envoi et téléchargement de fichiers.
**Fonctionnement :** le modèle écrit du code Python. Ce code tourne dans un conteneur isolé avec numpy, pandas, matplotlib et d'autres bibliothèques déjà installées. Les résultats (stdout, stderr, fichiers, graphiques) reviennent au modèle. Le conteneur est temporaire et repart de zéro à chaque session. On peut envoyer des fichiers et récupérer ceux qui sont produits.
**Usage dans l'écosystème :** l'architecture exacte de la tâche 30 (bac à sable). C'est ce qu'il faut à notre agent coder : non pas `bash` directement sur la machine, mais du code dans un conteneur temporaire. L'exemple d'OpenAI montre ce qu'il doit contenir : Python et les bibliothèques courantes, un échange de fichiers avec la conversation, la capture de stdout/stderr et un délai maximal. E2B (voir la section Infrastructure) le propose comme service séparé.
**Où le trouver :** platform.openai.com/docs/assistants/tools/code-interpreter
**Requête Perplexity :** `OpenAI Code Interpreter sandboxed execution architecture container ephemeral`

---

### Response API avec outils intégrés (recherche web, recherche de fichiers)
**De quoi il s'agit :** une API sans état, avec des outils intégrés facultatifs (recherche web, recherche dans des fichiers et contrôle de l'ordinateur) gérés par OpenAI.
**Fonctionnement :** on passe un tableau `tools` à l'API ; le modèle décide quand appeler chaque outil. Pour la recherche web, OpenAI interroge Bing et ajoute les résultats. Pour les fichiers, il interroge une base vectorielle préparée à l'avance. Le modèle cite ses sources. Cette API remplace l'ancienne Assistants API dans la plupart des cas.
**Usage dans l'écosystème :** l'outil de recherche web intégré est ce vers quoi doit tendre l'agent de recherche : au lieu d'appeler une API de recherche par HTTP, le modèle utilise l'outil dans sa boucle de raisonnement. Étudier la forme des citations (comment les références accompagnent le texte) pour suivre les sources dans notre couche de recherche.
**Où le trouver :** platform.openai.com/docs/api-reference/responses
**Requête Perplexity :** `OpenAI Response API built-in tools web search file search 2025`

---

### Realtime API (multimodal en continu)
**De quoi il s'agit :** une API WebSocket à faible latence pour échanger voix et texte en temps réel, avec des réponses vocales en moins de 200ms.
**Fonctionnement :** une connexion WebSocket reste ouverte et reçoit l'audio en continu. Le serveur détecte quand la personne arrête de parler, transcrit, calcule et renvoie la réponse audio, le tout dans la même connexion. Les appels de fonctions sont possibles pendant la conversation (par exemple, on demande la météo, le modèle appelle un outil et dit le résultat). Le mode texte existe aussi.
**Usage dans l'écosystème :** l'architecture de la tâche 28 (interface vocale). Notre chaîne message vocal Telegram, Whisper, tâche, ElevenLabs pourrait être remplacée par la Realtime API, avec bien moins d'attente et des appels d'outils pendant l'échange. Éclaire aussi l'architecture WebSocket entre tableau de bord et orchestrateur.
**Où le trouver :** platform.openai.com/docs/guides/realtime
**Requête Perplexity :** `OpenAI Realtime API WebSocket voice streaming architecture function calling latency`

---

## Google / DeepMind

> **Pourquoi étudier Google :** Agent2Agent (un standard entre agents), l'ancrage de Vertex AI et la fenêtre de 1M de tokens de Gemini résolvent des problèmes que nous rencontrerons dans les prochaines phases. L'approche de Google pour la communication entre agents est la plus ouverte et la plus compatible.

---

### Protocole Agent2Agent (A2A)
**De quoi il s'agit :** un standard ouvert de communication entre agents, proposé par Google. Des agents construits avec des outils différents (LangGraph, CrewAI, Bedrock, maison) échangent dans un format commun.
**Fonctionnement :** chaque agent publie une « Agent Card » (un fichier JSON décrivant ses capacités, ses formats d'entrée et de sortie et ses adresses). Les agents se découvrent grâce à ces cartes et communiquent en HTTP ou gRPC, avec des demandes typées et des réponses en continu. Les états d'une tâche (submitted, working, completed/failed) sont standardisés : tout agent peut être client ou serveur.
**Usage dans l'écosystème :** concerne directement le réseau d'agents HTTP. Nos serveurs ont des formats maison (TaskRequest, TaskResult). A2A apporte un standard éprouvé. L'adopter rendrait nos agents compatibles avec des outils externes sans travail particulier.
**Où le trouver :** github.com/google-deepmind/agent2agent | blog Google Cloud, « Introducing the Agent2Agent protocol »
**Requête Perplexity :** `Google Agent2Agent protocol A2A inter-agent communication standard specification 2025`

---

### Ancrage de Vertex AI avec Google Search
**De quoi il s'agit :** la recherche Google en temps réel pour les modèles Gemini. Le modèle récupère des résultats récents avant de répondre et cite les adresses des sources.
**Fonctionnement :** quand l'ancrage est actif, Vertex AI décide tout seul quand lancer une recherche. Les résultats (extraits et métadonnées, pas les pages entières) sont ajoutés au contexte avec leur source, et le modèle les cite. Une API de contrôle vérifie que ses affirmations sont soutenues par ces sources.
**Usage dans l'écosystème :** la version de production de la recherche web de notre agent. Au lieu d'appeler une API et d'ajouter les résultats à la main, l'ancrage gère la recherche, l'ajout au contexte et les citations. Le contrôle (la réponse correspond-elle aux sources ?) est la version de production de notre validation prévue.
**Où le trouver :** cloud.google.com/vertex-ai/docs/generative-ai/grounding/overview
**Requête Perplexity :** `Vertex AI Grounding Google Search Gemini citation grounding check architecture`

---

### Long contexte de Gemini (fenêtre de 1M de tokens)
**De quoi il s'agit :** Gemini 1.5 Pro et 2.0 Pro acceptent jusqu'à 1 million de tokens, soit ~750,000 mots ou tout le code d'un grand projet.
**Fonctionnement :** un mécanisme d'attention modifié évite que le coût n'augmente avec le carré de la longueur. On peut donner tout le code ou tous les documents dans une seule demande : le modèle trouve lui-même les passages utiles, sans étape de recherche séparée. Efficace quand le RAG perd de l'information (analyse de code sur plusieurs fichiers, lecture complète d'un contrat).
**Usage dans l'écosystème :** pour l'agent code : au lieu de découper tout le code d'Ecosystem et d'interroger le RAG, donner directement les fichiers utiles dans un long contexte pour une revue de code ou d'architecture. Moins d'erreurs de recherche, mais plus de tokens dépensés.
**Où le trouver :** deepmind.google/technologies/gemini/ | documentation de l'API Vertex AI de Google Cloud
**Requête Perplexity :** `Gemini 1.5 Pro long context 1M tokens use cases code analysis limitations`

---

### Vertex AI Reasoning Engine
**De quoi il s'agit :** un environnement géré, sans serveur, pour déployer des agents en Python. Il gère l'exécution, la montée en charge, les sessions et les traces.
**Fonctionnement :** on définit en Python une classe d'agent avec une méthode `query()`. Reasoning Engine l'emballe avec ses dépendances et la déploie. Il fonctionne directement avec LangChain, LangGraph, LlamaIndex et AG2 (AutoGen). Chaque session a son propre état. Les traces sont visibles dans Vertex AI Studio.
**Usage dans l'écosystème :** l'architecture visée pour déployer le réseau d'agents dans un cloud géré (phase 7, accès distant). L'isolation des sessions correspond à nos identifiants de trace par tâche. Les traces gérées remplacent nos journaux JSONL écrits à la main.
**Où le trouver :** cloud.google.com/vertex-ai/docs/reasoning-engine/overview
**Requête Perplexity :** `Vertex AI Reasoning Engine managed agent deployment LangChain session state tracing`

---

### NotebookLM (synthèse de connaissances à partir de sources)
**De quoi il s'agit :** un outil de recherche qui crée un « expert personnel » à partir de vos sources : PDF, adresses web, vidéos YouTube, Google Docs. Il produit des résumés, des questions-réponses et des présentations audio, uniquement à partir d'elles.
**Fonctionnement :** les sources sont découpées et stockées dans une base vectorielle privée, propre à chaque carnet. Toutes les réponses s'appuient seulement sur elles et citent des passages précis. Le modèle dit clairement « ce n'est pas dans vos sources » plutôt que d'inventer. La présentation audio est une discussion de 10-20 minutes, comme un podcast.
**Usage dans l'écosystème :** l'exemple à suivre pour notre agent mémoire. « Répondre seulement à partir du coffre », « citer la note d'où vient le fait » et « refuser de répondre de mémoire » : c'est le bon comportement pour interroger le coffre Obsidian. Étudier aussi son découpage, qui combine sens et structure pour garder l'organisation du document.
**Où le trouver :** notebooklm.google.com | session NotebookLM de Google I/O 2024
**Requête Perplexity :** `NotebookLM architecture how it works source grounding vector store chunking strategy`

---

### Google Cloud Pub/Sub
**De quoi il s'agit :** un service géré de messages asynchrones. Des éditeurs envoient des messages ; des abonnés les reçoivent séparément, à leur rythme, avec la garantie d'au moins une livraison.
**Fonctionnement :** les sujets séparent producteurs et consommateurs. N'importe quel nombre d'abonnés peut lire un sujet. Les messages sont dupliqués et conservés jusqu'à 7 jours. Un abonnement « push » envoie les messages à une adresse HTTP (webhook) ; un abonnement « pull » laisse l'abonné les demander. Les messages non livrés après N essais vont dans un sujet à part.
**Usage dans l'écosystème :** la version de production de l'architecture par événements vue avec AWS EventBridge. À appliquer pour séparer l'orchestrateur du tableau de bord, du bot Discord, du RAG et de l'écriture Obsidian. Chaque changement d'état d'une tâche est publié ; chaque abonné le traite de son côté.
**Où le trouver :** cloud.google.com/pubsub/docs
**Requête Perplexity :** `Google Cloud Pub/Sub architecture pub/sub vs message queue use cases`

---

### Appels de fonctions de Gemini
**De quoi il s'agit :** l'API d'outils de Gemini : on définit des fonctions avec un schéma JSON, et le modèle décide quand les appeler en extrayant des arguments typés.
**Fonctionnement :** on passe un tableau `tools` de définitions (nom, description, paramètres en schéma JSON). Le modèle renvoie soit un texte, soit un `function_call` avec ses arguments. Votre code exécute la fonction et renvoie le résultat. La boucle continue jusqu'à la réponse finale. Le mode `ANY` (toujours appeler une fonction) impose une extraction structurée.
**Usage dans l'écosystème :** le mode `ANY` est utile pour le planificateur : il oblige à renvoyer un plan JSON structuré (sous forme d'appel de fonction) plutôt qu'un texte libre, donc toujours lisible par la machine. Étudier aussi les appels parallèles (plusieurs outils appelés dans le même tour).
**Où le trouver :** cloud.google.com/vertex-ai/docs/generative-ai/multimodal/function-calling
**Requête Perplexity :** `Gemini function calling parallel tool calls ANY mode structured extraction`

---

## Microsoft / Azure

> **Pourquoi étudier Microsoft :** Semantic Kernel est l'outil d'orchestration open source le plus mûr. AutoGen est le modèle multi-agents le plus étudié. Azure Content Safety est la référence de production pour notre couche de sécurité.

---

### Semantic Kernel (SDK d'orchestration open source)
**De quoi il s'agit :** le SDK open source de Microsoft pour créer des applications à base de modèles, avec des extensions, des planificateurs et une mémoire. Fonctionne avec OpenAI, Azure OpenAI, Anthropic, Hugging Face.
**Fonctionnement :** les extensions sont des ensembles de fonctions décrites en langage courant. Le planificateur prend un objectif, choisit quelles extensions appeler et dans quel ordre, et crée un plan. Le Kernel l'exécute en gérant le contexte entre les étapes. La mémoire accepte plusieurs bases vectorielles (Chroma, Pinecone, Azure AI Search). Les appels de fonctions sont pris en charge pour tous les modèles compatibles.
**Usage dans l'écosystème :** étudier les planificateurs de Semantic Kernel, surtout `FunctionCallingStepwisePlanner`, proche de la boucle ReAct qu'il nous faut. Le format des extensions (nom, description, types d'entrée et de sortie) correspond à nos contrats d'agents et à nos outils. Le projet est open source : son code est la meilleure documentation.
**Où le trouver :** github.com/microsoft/semantic-kernel | learn.microsoft.com/semantic-kernel
**Requête Perplexity :** `Semantic Kernel FunctionCallingStepwisePlanner plugin architecture ReAct loop`

---

### AutoGen (conversations entre plusieurs agents)
**De quoi il s'agit :** l'outil de Microsoft Research où des agents échangent des messages pour résoudre une tâche ensemble.
**Fonctionnement :** un agent est défini par des instructions système, une liste d'outils et une fonction de réponse. Une conversation démarre entre un UserProxy (qui représente la personne) et un ou plusieurs AssistantAgents. Les agents s'envoient des messages ; à plusieurs, le GroupChatManager les distribue. On peut demander l'avis d'une personne à tout moment. Tout l'historique est conservé.
**Usage dans l'écosystème :** la boucle à deux agents (UserProxy et AssistantAgent, avec exécution de code) est le modèle de notre duo coder + reviewer. La classe `ConversableAgent`, avec ses réponses personnalisables, correspond à notre agent_server. Étudier les méthodes de GroupChat pour savoir quand faire parler les agents l'un après l'autre, à tour de rôle ou par sélection.
**Où le trouver :** github.com/microsoft/autogen | microsoft.github.io/autogen
**Requête Perplexity :** `AutoGen AG2 multi-agent GroupChat conversation patterns code execution 2025`

---

### Azure AI Content Safety
**De quoi il s'agit :** une API gérée qui détecte les contenus dangereux (haine, automutilation, contenu sexuel, violence, injection d'instructions, contenus protégés) dans les entrées et les sorties.
**Fonctionnement :** on envoie un texte (ou une image) et l'on reçoit des niveaux de gravité (0–7) pour 8 catégories. Une adresse à part, `ShieldPrompt`, détecte les injections et les tentatives de contournement avec une grande sensibilité. La réponse arrive en <100ms et peut servir de contrôle avant ou après tout appel à un modèle. On peut ajouter ses propres catégories.
**Usage dans l'écosystème :** la référence de production pour la tâche 85 (protection contre les injections) et la couche de sécurité. L'API `ShieldPrompt` fait exactement ce que nous construisons : l'appeler avant de donner un contenu externe à un agent. La note de gravité (0–7) correspond à nos niveaux de confiance (élevée : UNKNOWN ; moyenne : EXTERNAL avec avertissements ; faible : EXTERNAL).
**Où le trouver :** learn.microsoft.com/azure/ai-services/content-safety/
**Requête Perplexity :** `Azure Content Safety ShieldPrompt prompt injection detection API severity scoring`

---

### Azure AI Search (recherche hybride vectorielle + mots-clés)
**De quoi il s'agit :** un service de recherche géré qui combine les mots-clés (BM25) et la similarité vectorielle, avec un reclassement par le sens en option.
**Fonctionnement :** les documents sont indexés à la fois par mots-clés et par empreintes vectorielles (avec le modèle de votre choix). Les deux recherches tournent en parallèle, et leurs résultats sont fusionnés avec la Reciprocal Rank Fusion (RRF). Un modèle de reclassement réordonne ensuite les N meilleurs selon leur pertinence. Permet aussi de filtrer, de regrouper et de surligner.
**Usage dans l'écosystème :** cette recherche hybride (mots-clés + vecteurs + reclassement) est à adopter avec ChromaDB. Aujourd'hui, nous ne faisons que la recherche vectorielle. Ajouter BM25 en parallèle et fusionner avec RRF améliore nettement la précision, surtout pour des noms précis (identifiants de tâches, noms d'agents, codes d'erreur) que les vecteurs seuls gèrent mal.
**Où le trouver :** learn.microsoft.com/azure/search/ | article de Microsoft « Improving RAG with Hybrid Search »
**Requête Perplexity :** `Azure AI Search hybrid search BM25 vector RRF Reciprocal Rank Fusion semantic reranker`

---

### Azure Key Vault
**De quoi il s'agit :** un coffre géré pour secrets, clés et certificats, appuyé sur un module matériel de sécurité (HSM), avec règles d'accès et journal d'audit complet.
**Fonctionnement :** les secrets sont chiffrés avec des clés protégées par des HSM FIPS 140-2 de niveau 2. L'accès dépend des identités Azure AD : un service reçoit une identité gérée, et une règle lui donne le droit `get` sur des secrets précis. Personne ne voit la valeur sans identité autorisée. Tous les accès (lecture, écriture, administration) sont consignés dans Azure Monitor.
**Usage dans l'écosystème :** l'architecture de production pour la tâche 88 (isolation des secrets). L'« identité gérée », où un service prouve qui il est et reçoit un secret sans qu'aucune personne ne le voie, est le bon modèle à long terme pour les identifiants des agents. À comparer avec AWS Secrets Manager : le même problème, avec des modèles de droits un peu différents.
**Où le trouver :** learn.microsoft.com/azure/key-vault/
**Requête Perplexity :** `Azure Key Vault managed identity access policy credential rotation Python SDK`

---

### Phi-3 / Phi-4 (petits modèles de langage)
**De quoi il s'agit :** la famille de petits modèles de Microsoft (3.8B–14B de paramètres), très capables malgré leur taille et optimisés pour le raisonnement.
**Fonctionnement :** entraînés sur des données synthétiques choisies avec soin, de « qualité manuel scolaire », plutôt que sur du texte brut d'internet. Le modèle Phi-4 14B approche GPT-4 sur des tests de raisonnement en étant 10x plus petit. Ils tournent sur des cartes graphiques grand public (8GB de VRAM pour Phi-3-mini). Disponibles sur Hugging Face, Azure AI et Ollama.
**Usage dans l'écosystème :** candidats pour la tâche 32 (secours local). Phi-3-mini ou Phi-4-mini avec Ollama, pour un coût presque nul sur les tâches simples (écriture en mémoire, mise en forme, classement) qui n'ont pas besoin de Haiku. Tester Phi-4 pour l'agent mémoire : il pourrait suffire, à $0 par appel.
**Où le trouver :** huggingface.co/microsoft/Phi-4 | ollama.ai (modèles phi3, phi4)
**Requête Perplexity :** `Microsoft Phi-4 model benchmark performance Ollama local deployment reasoning`

---

### GitHub Copilot Workspace (code écrit par un agent)
**De quoi il s'agit :** l'environnement de GitHub où l'IA planifie, écrit et améliore du code dans plusieurs fichiers à partir de la description d'une tâche.
**Fonctionnement :** à partir d'une tâche (« corrige ce bug », « ajoute cette fonction »), Copilot Workspace crée un plan montrant quels fichiers vont changer et comment. On relit le plan avant que l'IA écrive du code. Le code est produit fichier par fichier. On peut revoir le plan ou chaque fichier. Tout va dans une nouvelle branche. L'IA peut lancer les tests et corriger les échecs.
**Usage dans l'écosystème :** un modèle pour l'agent coder et le principe « un plan avant le code ». « Montrer le plan, attendre l'accord, puis écrire » correspond à nos demandes d'approbation (tâche 21) appliquées au code. « L'IA lance les tests et corrige les échecs » correspond à l'échange entre les agents tester et coder.
**Où le trouver :** githubnext.com/projects/copilot-workspace | blog GitHub, « Copilot Workspace »
**Requête Perplexity :** `GitHub Copilot Workspace agentic coding plan iterate test fix architecture`

---

## Meta / Open Source

---

### Llama 3.1 / 3.2 / 3.3 (modèles à poids ouverts)
**De quoi il s'agit :** la famille de modèles à poids ouverts de Meta. Llama 3.1 70B rivalise avec GPT-4 ; Llama 3.2 3B tourne sur un téléphone. Utilisables en local, ajustables et déployables sans coût d'API.
**Fonctionnement :** les poids se téléchargent sur le site de Meta (licence nécessaire). On les lance avec Ollama, llama.cpp ou vLLM. Avec Ollama, une seule commande suffit pour télécharger et utiliser une variante. Llama 3.1+ gère les appels d'outils dans un format standard. La fenêtre de contexte est de 128K tokens.
**Usage dans l'écosystème :** tâche 32 (secours local). Utiliser Llama 3.2 3B avec Ollama pour les tâches simples ou de fond (classement de texte, mise en forme de la mémoire, résumé de recherche), sans coût d'API. Garder Haiku pour les tâches moyennes et Sonnet pour les complexes. Le modèle 70B peut remplacer Sonnet pour beaucoup de tâches de code et d'architecture, au prix d'un matériel plus puissant.
**Où le trouver :** llama.meta.com | ollama.ai | huggingface.co/meta-llama
**Requête Perplexity :** `Llama 3.3 70B Ollama local deployment tool calling performance benchmark 2025`

---

### FAISS (Facebook AI Similarity Search)
**De quoi il s'agit :** la bibliothèque open source de Meta pour chercher efficacement des vecteurs semblables. Elle fait tourner des systèmes RAG à l'échelle de Meta.
**Fonctionnement :** FAISS construit des index spécialisés (IVF, HNSW, PQ) qui trouvent en quelques millisecondes des voisins approchés parmi des millions de vecteurs. Un index IVF divise l'espace en groupes et ne cherche que dans les plus proches : une petite perte de précision pour une vitesse 100x supérieure. Accélération possible sur carte graphique. Un index exact existe pour les petites collections.
**Usage dans l'écosystème :** une alternative à ChromaDB. FAISS est nettement plus rapide à grande échelle, mais ne gère ni le filtrage par métadonnées ni les collections : il faut s'en charger. À comparer avec ChromaDB quand le coffre dépassera >100K extraits. Son index HNSW utilise le même algorithme que pgvector et Weaviate.
**Où le trouver :** github.com/facebookresearch/faiss | engineering.fb.com/2017/03/29/data-infrastructure/faiss-a-library-for-efficient-similarity-search/
**Requête Perplexity :** `FAISS vs ChromaDB performance comparison IVF HNSW index RAG production`

---

### React Flow (visualisation de graphes)
**De quoi il s'agit :** une bibliothèque JavaScript pour créer des interfaces de graphes interactifs : schémas, flux de données, enchaînements, dépendances.
**Fonctionnement :** on définit les nœuds et les liens comme des composants React. Déjà prévus : relier par glissement, zoom, mini-carte, sélection, annuler et rétablir. Des nœuds personnalisés peuvent contenir n'importe quel élément. Les algorithmes dagre et ELK les placent automatiquement. L'état du graphe est un simple objet JS, facile à enregistrer.
**Usage dans l'écosystème :** la visualisation des pipelines du tableau de bord (aujourd'hui un SVG codé à la main). La remplacer par React Flow pour la rendre interactive : cliquer sur une étape pour voir ses tâches, déplacer les liens, colorer les nœuds selon l'état (en cours, terminé, échoué). Chaque nœud pourrait montrer ses tokens, sa durée et son coût.
**Où le trouver :** reactflow.dev | github.com/xyflow/xyflow
**Requête Perplexity :** `React Flow interactive DAG visualization dynamic status nodes examples`

---

## AI Infrastructure Tools

> **Pourquoi c'est important :** ce sont des services spécialisés qui résolvent des problèmes difficiles (bac à sable, observation des modèles, recherche web, évaluation) mieux qu'une solution maison. Chacun remplace des semaines de travail par un appel de 5 lignes.

---

### E2B Code Interpreter (exécution isolée comme service)
**De quoi il s'agit :** des environnements Python/JavaScript isolés dans le cloud pour les agents. Un environnement neuf démarre en <200ms, exécute le code et renvoie stdout, stderr et les fichiers.
**Fonctionnement :** E2B utilise des microVM Firecracker, des machines virtuelles très légères, isolées, qui démarrent en quelques millisecondes. L'agent écrit du Python ; on l'envoie à l'API d'E2B ; il s'exécute et renvoie stdout, stderr et les fichiers. L'environnement a un accès internet (réglable), un système de fichiers et les paquets courants. Il est détruit après la session.
**Usage dans l'écosystème :** la bonne solution pour la tâche 30 (bac à sable). Au lieu de construire nous-mêmes l'isolation Docker, utiliser E2B. L'agent coder envoie le code, reçoit les résultats et continue sa boucle. Coût d'environ $0.002/heure par environnement. Un seul appel du SDK Python suffit.
**Où le trouver :** e2b.dev | github.com/e2b-dev/e2b | e2b.dev/docs
**Requête Perplexity :** `E2B code interpreter sandbox LLM agent Python integration pricing Firecracker`

---

### Tavily Search API (recherche web pensée pour l'IA)
**De quoi il s'agit :** une API de recherche web conçue pour les agents : elle renvoie des résultats structurés, nettoyés et pertinents, pas du HTML brut.
**Fonctionnement :** Tavily parcourt et indexe le web en pensant à la lecture par un modèle. Chaque résultat contient le titre, l'adresse, le texte nettoyé (sans menus ni publicités) et une note de pertinence. Le mode `search_depth=advanced` extrait les paragraphes les plus utiles. Les réponses sont en JSON. Tarif : 1000 recherches gratuites par mois, puis $0.01 par recherche.
**Usage dans l'écosystème :** remplace directement tout appel brut à Google ou Bing dans l'agent de recherche. Le JSON nettoyé supprime l'étape d'extraction des pages. La note de pertinence permet d'écarter les mauvais résultats sans appeler un modèle. Bien mieux que d'extraire des pages brutes, ce qui déclenche les protections contre les robots et ramène des menus inutiles.
**Où le trouver :** tavily.com | docs.tavily.com | github.com/tavily-ai/tavily-python
**Requête Perplexity :** `Tavily search API LLM agent integration vs SerpAPI vs Brave pricing comparison`

---

### LangSmith (observation et évaluation des modèles)
**De quoi il s'agit :** la plateforme hébergée de LangChain pour tracer, déboguer et évaluer des applications à base de modèles. Chaque demande, appel d'outil et réponse est enregistré et consultable.
**Fonctionnement :** on ajoute le SDK LangSmith au code (une ligne). Chaque appel crée un « Run » avec l'entrée, la sortie, le modèle, la latence, les tokens, le coût et sa place dans la trace. On peut rejouer des exécutions, comparer des versions d'instructions, annoter les résultats et définir des évaluateurs (personne ou modèle) qui s'appliquent automatiquement. S'intègre à LangChain, mais fonctionne aussi seul avec le SDK Python `langsmith`.
**Usage dans l'écosystème :** la version de production de nos traces et de notre boucle d'évaluation (tâches 89–90). Le décorateur `trace` s'applique à n'importe quelle fonction Python, sans LangChain. L'ajouter à `agent_server._execute()` montrerait tout de suite chaque appel avec son contexte, ses tokens et son coût, à la place de nos journaux JSONL.
**Où le trouver :** smith.langchain.com | docs.smith.langchain.com
**Requête Perplexity :** `LangSmith tracing LLM evaluation without LangChain standalone SDK setup`

---

### Langfuse (observation des modèles, open source)
**De quoi il s'agit :** l'alternative open source à LangSmith. Une plateforme complète (traces, évaluations, gestion des instructions, jeux de données, mesures) que l'on peut héberger soi-même avec Docker.
**Fonctionnement :** un SDK Python/TypeScript entoure les appels avec le décorateur `@observe` ou un gestionnaire de contexte. Chaque appel est envoyé au serveur Langfuse (cloud ou hébergé soi-même) avec toutes ses informations. L'interface montre l'arbre des traces, les tokens dans le temps, le coût par modèle, la latence et les notes. Les instructions sont versionnées et testées en A/B sur un usage réel.
**Usage dans l'écosystème :** préféré à LangSmith dans notre cas : hébergeable soi-même (aucune donnée ne quitte la machine), open source, avec les versions d'instructions (tâche 90) et l'évaluation (tâche 89) dans un seul outil. À installer sur la même machine. Sa gestion des instructions est exactement la tâche 90 : des versions, avec retour en arrière.
**Où le trouver :** langfuse.com | github.com/langfuse/langfuse | cloud.langfuse.com
**Requête Perplexity :** `Langfuse self-hosted LLM observability prompt versioning evaluation setup Docker`

---

### Weights & Biases Weave (évaluation et suivi des modèles)
**De quoi il s'agit :** l'outil d'évaluation de W&B, construit sur sa plateforme de suivi d'expériences. Évalue les résultats d'agents en grand nombre, avec un modèle juge et des annotations humaines.
**Fonctionnement :** on définit un jeu de paires (entrée, résultat attendu) et des évaluateurs (modèle juge avec une grille, expression régulière, similarité, etc.). `weave.Evaluation` s'applique à n'importe quelle fonction : elle traite toutes les entrées, récupère les sorties, les note et donne les résultats d'ensemble. Tout est versionné et comparable. S'intègre au suivi d'expériences de W&B pour relier les notes aux changements de modèle ou d'instructions.
**Usage dans l'écosystème :** l'outil d'évaluation pour la tâche 89 (évaluation + retours). Construire un jeu de référence de paires (tâche, résultat attendu) à partir des corrections passées. Lancer chaque nuit une comparaison entre les instructions actuelles et la référence. Repérer automatiquement les baisses de qualité.
**Où le trouver :** wandb.ai/site/weave | github.com/wandb/weave
**Requête Perplexity :** `Weights Biases Weave LLM evaluation LLM-as-judge dataset scoring framework`

---

### Pinecone (base vectorielle gérée)
**De quoi il s'agit :** une base vectorielle gérée, sans serveur. Rien à administrer : on envoie des vecteurs, on interroge. Passe automatiquement de 0 à des milliards de vecteurs.
**Fonctionnement :** on envoie des vecteurs avec un identifiant et des métadonnées facultatives. Une recherche renvoie les K plus proches. L'offre sans serveur facture à la requête, pas à l'heure : $0 pour les premières 100K requêtes par mois. Des espaces de noms isolent les données (chacune de nos 9 collections pourrait en avoir un). On peut filtrer par métadonnées (date, agent, trust_level, etc.).
**Usage dans l'écosystème :** remplaçant de ChromaDB en production si la version locale devient instable ou trop lente. Ses espaces de noms correspondent bien à nos 9 collections RAG. Le prix à l'usage signifie un coût nul tant que le coffre reste petit. Le filtrage par métadonnées (seulement INTERNAL, seulement les 7 derniers jours, etc.) est plus abouti que celui de ChromaDB.
**Où le trouver :** pinecone.io | docs.pinecone.io
**Requête Perplexity :** `Pinecone serverless vector database vs ChromaDB self-hosted comparison namespace metadata filtering`

---

### Qdrant (base vectorielle open source et rapide)
**De quoi il s'agit :** une base vectorielle open source écrite en Rust, avec filtrage intégré, vecteurs creux et quantification. Hébergeable soi-même ou gérée dans le cloud.
**Fonctionnement :** les collections stockent des vecteurs avec des données JSON. Les filtres s'appliquent avant ou après la recherche grâce à un index spécialisé, sans tout parcourir. Accepte plusieurs vecteurs par document, des vecteurs creux (pour combiner avec BM25) et la quantification (4-8x moins de mémoire). API REST et gRPC.
**Usage dans l'écosystème :** le meilleur remplaçant de ChromaDB à héberger soi-même. Les vecteurs creux rendent simple la recherche hybride (vecteurs + BM25), exactement ce que conseille l'analyse d'Azure AI Search. À lancer dans un conteneur Docker à côté de l'écosystème. Nettement plus rapide que ChromaDB pour les recherches filtrées (trust_level=INTERNAL + date > X + collection = obsidian_notes).
**Où le trouver :** qdrant.tech | github.com/qdrant/qdrant | hub.docker.com/r/qdrant/qdrant
**Requête Perplexity :** `Qdrant vs ChromaDB performance hybrid search sparse vector Docker self-hosted benchmark`

---

### Modal (calcul GPU sans serveur)
**De quoi il s'agit :** une plateforme cloud pour exécuter du Python sur GPU sans rien installer. On écrit une fonction, on la décore avec `@modal.function`, et l'on obtient une adresse avec GPU.
**Fonctionnement :** on écrit une fonction Python décorée avec `@modal.function(gpu="A10G")`. Modal construit le conteneur, réserve le GPU, exécute la fonction et libère tout. Le démarrage à froid prend ~5 secondes. Facturation à la seconde de GPU, ~$0.0015/seconde pour un A10G. Compatible avec Ollama, vLLM et les modèles HuggingFace. La fonction s'appelle de n'importe où avec le client Modal.
**Usage dans l'écosystème :** faire tourner des modèles (tâche 32) à la demande, sans machine GPU dédiée. Déployer Llama 3.3 70B sur Modal : disponible quand il le faut, gratuit au repos. Une recherche qui profite d'un modèle 70B appelle Modal, reçoit le résultat, et c'est fini. Mieux que de garder une machine GPU allumée 24/7 pour un usage occasionnel.
**Où le trouver :** modal.com | modal.com/docs
**Requête Perplexity :** `Modal serverless GPU Ollama vLLM deployment Llama cost per second cold start`

---

### Redis (données en mémoire + messages + recherche vectorielle)
**De quoi il s'agit :** un stockage clé-valeur en mémoire, avec sauvegarde, messages pub/sub, files de tâches (avec Streams) et recherche vectorielle (avec RedisSearch).
**Fonctionnement :** les structures (textes, tables, listes, ensembles, flux) sont en mémoire, avec une sauvegarde facultative sur disque. Redis Streams est un journal auquel on ajoute des entrées, avec des groupes de consommateurs : idéal pour une file de tâches. Redis Pub/Sub envoie des messages sans les conserver, avec moins d'une milliseconde de latence. Redis Stack ajoute RedisSearch pour chercher dans des documents JSON, par texte ou par vecteur.
**Usage dans l'écosystème :** un candidat à plusieurs usages. Redis Streams remplacerait la `PriorityTaskQueue` en mémoire et survivrait aux redémarrages. Redis Pub/Sub remplacerait la synchronisation HTTP entre orchestrateur et tableau de bord par une diffusion d'événements. RedisSearch ajouterait la recherche dans le journal. Un seul conteneur Docker pour les trois besoins.
**Où le trouver :** redis.io | redis.io/docs | hub.docker.com/_/redis
**Requête Perplexity :** `Redis Streams task queue consumer group vs SQS self-hosted Python integration`

---

### Jina AI Reader API
**De quoi il s'agit :** une API qui transforme une adresse web en texte propre. On donne une adresse, on reçoit du markdown structuré avec le contenu principal, les tableaux conservés et les images décrites.
**Fonctionnement :** on ajoute `https://r.jina.ai/` devant une adresse. Le navigateur de Jina charge la page, extrait le contenu (sans menus, publicités, en-têtes ni pieds de page) et renvoie du markdown propre. Gère les pages très dynamiques et les PDF, sans clé pour un usage simple. Une clé facultative augmente les limites et ajoute des fonctions (ancrage, segmentation). Renvoie le titre, l'adresse, le contenu et, en option, la description des images.
**Usage dans l'écosystème :** remplace directement les appels `web_fetch()` de l'agent de recherche. Au lieu de récupérer du HTML brut et d'essayer d'en extraire le texte, appeler Jina Reader : la sortie est déjà prête pour le modèle. Réduit fortement le risque d'injection (contenu extrait, pas de HTML avec des scripts). L'offre gratuite est généreuse.
**Où le trouver :** jina.ai/reader | r.jina.ai/[any-url]
**Requête Perplexity :** `Jina AI Reader API web scraping clean markdown extraction prompt injection surface`

---

## Original Repos

*(Issus du fichier d'origine, conservés comme référence)*

### baryhuang/claude-code-by-agents
**Adresse :** https://github.com/baryhuang/claude-code-by-agents
**De quoi il s'agit :** Claude Code piloté par des sous-agents. Une orchestration par programme, avec Claude Code comme moteur.
**À reprendre pour :** la planification, le découpage des tâches, l'évolution automatique (tâche 16)

### 0ldh/claude-code-agents-orchestra
**Adresse :** https://github.com/0ldh/claude-code-agents-orchestra
**De quoi il s'agit :** un modèle « chef d'orchestre et interprètes » pour Claude Code.
**À reprendre pour :** l'exécution parallèle du DAG, la structure de la bibliothèque de compétences, le routage par un superviseur

### OpenAPI Specification 3.0.3
**Adresse :** https://spec.openapis.org/oas/v3.0.3#schema
**Usage :** concevoir formellement l'API REST de l'orchestrateur, interface de requête en langage courant (tâche 34)

### MyClaw AI
**Adresse :** https://myclaw.ai
**De quoi il s'agit :** une IA juridique : du langage courant à l'action structurée, et des idées d'interface pour un agent spécialisé.
**À reprendre pour :** l'interface de requête en langage courant (tâche 34), la conversion d'instructions (tâche 17)

---

## Référence rapide — fonctions et tâches correspondantes

| Fonction | Entreprise | Tâche de l'écosystème |
|---|---|---|
| Bedrock Agents / Action Groups | AWS | Boucle d'appels d'outils par un agent (manque essentiel) |
| Bedrock Guardrails / ShieldPrompt | AWS / Azure | Tâche 85 — protection contre les injections |
| Bedrock Knowledge Bases | AWS | Tâche 22 — pipeline RAG (découpage hiérarchique) |
| Secrets Manager / Key Vault | AWS / Azure | Tâche 88 — isolation des secrets |
| Machine à états de Step Functions | AWS | Amélioration du schéma de l'exécuteur DAG |
| EventBridge / Pub/Sub | AWS / Google | Séparation entre l'orchestrateur et les services par des événements |
| SQS / Redis Streams | AWS / Redis | File par priorité durable (remplace celle en mémoire) |
| Structured Outputs | OpenAI / Google | Planification — format de plan JSON garanti |
| Threads / Runs API | OpenAI | Agent mémoire — un fil durable par projet |
| Batch API | OpenAI | Ajout au RAG — moins cher pour l'indexation en masse |
| Code Interpreter / E2B | OpenAI / E2B | Tâche 30 — bac à sable |
| Realtime API | OpenAI | Tâche 28 — interface vocale |
| Protocole Agent2Agent | Google | Format standard pour le réseau d'agents HTTP |
| Ancrage de Vertex AI | Google | Agent de recherche — citations et validation du résultat |
| Long contexte (1M) | Google | Agent code — analyse de tout le code |
| Méthodes de NotebookLM | Google | Agent mémoire — réponses appuyées sur les sources seulement |
| Planificateur de Semantic Kernel | Microsoft | Référence pour le module de planification |
| Boucle de conversation d'AutoGen | Microsoft | Duo d'agents coder + reviewer |
| Content Safety / ShieldPrompt | Azure | Tâche 85 — injections en production |
| Azure AI Search (hybride) | Azure | Amélioration du RAG — BM25 + vecteurs + reclassement |
| App Intents / routage des intentions | Apple | Planification — classement typé des intentions avant l'envoi |
| Méthodes de Semantic Index | Apple | RAG — ajout continu en arrière-plan |
| Private Cloud Compute | Apple | Référence pour le modèle de confiance |
| Foundation Models (local) | Apple | Tâche 32 — architecture du modèle local |
| Llama 3.x | Meta | Tâche 32 — modèle local (avec Ollama) |
| Phi-4 | Microsoft | Tâche 32 — modèle local (petit, rapide) |
| React Flow | Meta/OSS | Tableau de bord — visualisation des pipelines |
| FAISS | Meta | RAG — base vectorielle à grande échelle |
| E2B | Startup | Tâche 30 — bac à sable (à utiliser en premier) |
| Tavily | Startup | Agent de recherche — API de recherche web |
| LangSmith / Langfuse | LangChain / OSS | Tâches 89–90 — évaluation + versions d'instructions |
| W&B Weave | Weights & Biases | Tâche 89 — outil d'évaluation |
| Pinecone / Qdrant | Base vectorielle en service | RAG — candidats pour remplacer ChromaDB |
| Modal | Startup | Tâche 32 — GPU à la demande pour modèles locaux |
| Redis | OSS | File, messages et recherche dans un seul service |
| Jina Reader | Startup | Agent de recherche — extraction propre du contenu web |

---

*Les outils concurrents (LangGraph, CrewAI, AutoGen) sont dans [Orchestrator Comparison](/notes/orchestrator-comparison)*
*Les références d'architecture de sécurité sont dans Claude Team Review — Full System Audit*
