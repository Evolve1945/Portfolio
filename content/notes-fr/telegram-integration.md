## De quoi s'agit-il
Telegram est la principale interface mobile du Claude Ecosystem. La liaison a deux parties : l'envoi de notifications (alertes, résumés, demandes d'approbation) et l'écoute de commandes (que l'on envoie pour contrôler le système). Ensemble, elles font du téléphone une télécommande et un panneau d'alerte complets, accessibles de n'importe où.

## Pourquoi c'est important
L'écosystème tourne tout seul, souvent sans surveillance. Telegram permet de rester en contact sans être à son bureau. Avertissements de budget, tâches terminées, pannes et approbations arrivent sur le téléphone en temps réel. Comme l'échange va dans les deux sens, on peut aussi agir (approuver une tâche, demander un résumé, vérifier la file) partout où il y a du réseau.

## Comment ça marche
La liaison demande deux variables d'environnement : `TELEGRAM_BOT_TOKEN` (le jeton du bot, obtenu avec BotFather sur Telegram) et `TELEGRAM_CHAT_ID` (votre identifiant Telegram, pour que vous soyez la seule personne à recevoir les messages et à pouvoir envoyer des commandes).

L'**envoi de notifications** (`orchestrator/notifier/telegram.py`) utilise l'adresse sendMessage de Telegram. Les messages sont mis en forme en Markdown (titres en gras, blocs de code pour les détails techniques). Un intervalle d'au moins 1.2 seconde entre deux messages respecte les limites de Telegram. Une mémoire des envois récents (fenêtre de 5 minutes, réglable) évite d'envoyer deux fois la même alerte, ce qui est essentiel quand un service redémarre en boucle ou qu'un seuil de budget est franchi plusieurs fois.

L'**écoute des commandes** (`orchestrator/notifier/telegram_commands.py`) interroge Telegram en continu (`getUpdates`, délai de 30 secondes). À chaque tour, les nouveaux messages de votre identifiant sont traités. Les commandes sont comparées à une liste stricte (`/approve`, `/reject`, `/status`, `/budget`, `/queue`, `/briefing`). Une commande inconnue reçoit un message d'aide. L'écoute tourne en arrière-plan : si elle plante, l'envoi de notifications continue.

**Types d'alertes :** tâche terminée (agent, durée, coût), tâche échouée (résumé de l'erreur, nombre d'essais), avertissement de budget (80% du plafond du jour ou du mois), budget dépassé (plafond atteint, système en pause), panne d'un service (nom, début), rétablissement (nom, durée totale), demande d'approbation (détails, coût estimé, approuver ou rejeter), résumé hebdomadaire (statistiques).

**Mode silencieux :** une alerte peut arriver sans faire sonner le téléphone avec `disable_notification=True`, pour les messages d'information aux heures calmes.

## État actuel
 Construit : l'envoi et l'écoute sont en service et reliés à tous les composants principaux.

## Fichiers clés
- `orchestrator/notifier/telegram.py` — envoi, limitation du rythme, suppression des doublons
- `orchestrator/notifier/telegram_commands.py` — écoute des commandes, boucle d'interrogation

## Questions ouvertes et limites connues
- L'interface vocale (prévue) ajoutera les messages vocaux à cette liaison.
- Les messages venus de Telegram ne passent pas encore par le contrôle de confiance.

## Notes liées
- Features/Implemented/Telegram Notifications — types d'alertes et branchements
- Features/Implemented/Telegram Commands — liste des commandes
- [Voice Interface](/notes/voice-interface) — les messages vocaux ajoutés à cette liaison
