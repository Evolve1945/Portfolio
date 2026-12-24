## De quoi s'agit-il
La liaison avec Discord permet à l'écosystème d'envoyer des notifications, des demandes d'approbation et des alertes de coût dans un canal, par une adresse webhook. C'était le premier canal de notification, avant Telegram. Elle existe toujours dans le code (surtout pour les approbations et le contrôle du budget) et peut servir en plus de Telegram, qui est maintenant le canal principal et le plus complet.

## Pourquoi c'est important
Discord est pratique en équipe ou quand on préfère un canal sur ordinateur. Le webhook ne demande aucun compte de bot, juste une adresse prise dans les réglages d'un canal. Pour ceux qui passent plus de temps sur Discord que sur Telegram, cela reste une bonne solution. Les boutons d'approbation intégrés au message (« Approve / Reject ») sont aussi une particularité pas encore reproduite sur Telegram.

## Comment ça marche
Un webhook Discord reçoit une requête HTTP POST à une adresse propre au canal. Le contenu est un objet JSON qui décrit le message : texte, cartes enrichies (champs, couleurs, titres) et boutons d'action (pour les approbations).

La variable `DISCORD_WEBHOOK_URL` active la liaison. Une fois définie, le Budget Guard, les demandes d'approbation et le Watchdog envoient des messages mis en forme dans le canal. Une demande d'approbation contient deux boutons, Approve et Reject, qui rappellent l'API d'approbation de l'orchestrateur.

Les commandes slash du bot Discord (`/status`, `/budget`, `@mention routing`) ont aussi été construites dans la tâche 13.5, mais elles sont largement remplacées par les commandes Telegram, plus fiables sur mobile et sans application de bot côté serveur.

## État actuel
 Partiel : les notifications par webhook fonctionnent. Les commandes slash existent, mais ne sont plus vraiment entretenues. Telegram est le canal principal conseillé.

## Fichiers clés
- `orchestrator/budget/guard.py` — envoi des alertes par webhook Discord
- `orchestrator/gates/gate.py` — construction du message avec boutons d'approbation

## Questions ouvertes et limites connues
- Discord est un canal secondaire : des différences avec Telegram peuvent apparaître à mesure que le code évolue.
- Les boutons demandent que l'orchestrateur soit joignable par les serveurs de Discord, ce qui peut être impossible sans Tailscale ou redirection de port.

## Notes liées
- [Telegram](/notes/telegram-integration) — le canal de notification principal, entièrement pris en charge
- Features/Implemented/Approval UI — l'approbation depuis le tableau de bord (sans dépendance externe)
