## De quoi s'agit-il
Le Watchdog est le gardien du Claude Ecosystem. Il tourne en arrière-plan et vérifie sans cesse que l'orchestrateur, le tableau de bord et les 11 serveurs d'agents sont en vie et répondent. Si un service tombe ou ne répond plus, il le relance automatiquement, puis envoie une alerte Telegram qui dit ce qui est tombé et quand c'est rétabli.

## Pourquoi c'est important
Dans tout système complexe qui tourne sur un ordinateur personnel, des services tombent : bugs, mémoire insuffisante, mises à jour de Windows, coupures. Sans le Watchdog, un agent ou l'orchestrateur s'arrêterait en silence : ni alerte, ni relance, ni trace. On pourrait ne pas s'en rendre compte pendant des heures. Grâce à lui, l'écosystème se répare : la plupart des pannes sont résolues en quelques secondes, et l'on est toujours prévenu, même sans rien avoir à faire.

## Comment ça marche
Le Watchdog vérifie la santé des services de deux façons. Pour l'orchestrateur et le tableau de bord, il envoie des requêtes HTTP à leur adresse `/health` toutes les quelques secondes ; sans réponse ou en cas d'erreur, le service est considéré comme tombé. Pour les 11 serveurs d'agents, il vérifie à la fois l'adresse HTTP et l'identifiant du processus (PID), pour confirmer que le processus Python tourne encore.

Quand un service est tombé, le Watchdog attend un court instant (pour écarter un simple accroc) puis tente une relance. Le délai augmente à chaque fois : 5 secondes pour le premier essai, 10 pour le deuxième, 20 pour le troisième, et ainsi de suite, jusqu'à 5 minutes entre deux essais. Cela évite de noyer le système sous les relances quand un service a un problème durable.

Chaque panne et chaque rétablissement sont consignés dans le coffre Obsidian comme note d'erreur (heure, service, état) et envoyés sur Telegram. Le Watchdog lui-même est enregistré comme service Windows avec NSSM ou le Planificateur de tâches : il redémarre donc avec l'ordinateur.

## État actuel
 Construit : contrôles HTTP + PID, relances à délai croissant, alertes Telegram et notes d'erreur Obsidian sont en service.

## Fichiers clés
- `watchdog.py` — boucle principale : contrôles, relances, envoi des alertes
- `setup/install_service.ps1` — script d'installation du service Windows

## Questions ouvertes et limites connues
- Le Watchdog surveille pour l'instant les agents de façon indirecte (par HTTP). Lui faire surveiller directement la table des processus d'AgentRegistry est une amélioration prévue.

## Notes liées
- Features/Implemented/Always-On Service — le service Windows qui garde le Watchdog actif après un redémarrage
- [Agent Mesh](/notes/agent-mesh) — les serveurs d'agents surveillés
- [Telegram](/notes/telegram-integration) — reçoit les alertes de panne et de rétablissement
- [Orchestrator](/notes/orchestrator) — l'un des services surveillés
