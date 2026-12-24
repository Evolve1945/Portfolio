## De quoi s'agit-il
Le Code Sandbox est un environnement isolé pour exécuter le code produit par l'agent coder. Quand l'IA écrit un programme Python ou JavaScript et doit le tester, le code tourne dans un conteneur Docker (un environnement virtuel fermé) et non directement sur la machine. Le conteneur n'a accès ni à internet ni aux fichiers personnels, et ses limites de processeur et de mémoire sont strictes. Quoi qu'il arrive à l'intérieur, l'ordinateur est protégé.

## Pourquoi c'est important
Laisser une IA exécuter n'importe quel code directement sur son ordinateur est un vrai risque. Même une erreur de bonne foi pourrait supprimer des fichiers, installer un logiciel ou faire des changements non voulus. Grâce au Code Sandbox, l'agent coder peut exécuter et vérifier son code sans ce risque. Si le code plante, se bloque ou se comporte bizarrement, le conteneur est jeté, sans effet durable. C'est ce qui rend l'agent coder vraiment utile, au lieu d'être un simple outil de suggestion.

## Comment ça marche
Le bac à sable repose sur Docker, une technologie répandue pour faire tourner des applications dans des conteneurs isolés. Quand l'agent coder doit exécuter du code, il l'envoie par un appel d'API interne. Un conteneur neuf est créé à partir d'une image prête (Python ou Node.js selon le langage), exécute le code, capture la sortie (stdout, stderr, code de sortie) et renvoie le résultat à l'agent.

Le conteneur a des limites de sécurité strictes : aucun accès réseau (`--network none`), système de fichiers en lecture seule sauf un dossier de travail temporaire, un demi-cœur de processeur (`--cpus 0.5`), 256 Mo de mémoire et 30 secondes d'exécution au maximum. Quand le code se termine (ou dépasse le délai), le conteneur est détruit automatiquement : rien ne reste.

Deux images Docker sont prêtes : `Dockerfile.python` pour Python et `Dockerfile.node` pour JavaScript/Node.js. Un script PowerShell `build.ps1` les construit à la première installation. Le bac à sable a une adresse de contrôle (`GET /sandbox/health`) et une adresse d'exécution (`POST /sandbox/run`), utilisées par l'orchestrateur et la boucle d'outils.

## État actuel
 Construit : images Docker prêtes, adresses d'API en service, intégré à l'orchestrateur et à la boucle d'outils. Toutes les limites de sécurité (isolation réseau, lecture seule, processeur et mémoire, délai) sont appliquées.

## Fichiers clés
- `orchestrator/sandbox/sandbox.py` — classe Sandbox, liaison avec l'API Docker, méthode d'exécution de `CodeSandbox`
- `orchestrator/sandbox/Dockerfile.python` — image du bac à sable Python
- `orchestrator/sandbox/Dockerfile.node` — image du bac à sable Node.js
- `orchestrator/sandbox/build.ps1` — script de construction des images

## Questions ouvertes et limites connues
- Les limites de mémoire (256 Mo) et de processeur (0,5 cœur) sont volontairement prudentes. Pour des tâches lourdes en données, il faudra peut-être les augmenter au cas par cas, ce qui demande un réglage prévu pour cela.

## Notes liées
- [Tool Loop](/notes/tool-loop) — utilise le bac à sable quand l'agent coder doit exécuter du code
- [Agent Mesh](/notes/agent-mesh) — l'agent coder est le principal utilisateur du bac à sable
- Security/Agent Contracts — le contrat de l'agent coder dit si l'exécution de code est un outil autorisé
