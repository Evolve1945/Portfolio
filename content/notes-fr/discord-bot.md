> Un canal à double sens pour l'écosystème — notifications en temps réel envoyées sur Discord, tâches renvoyées depuis n'importe quel appareil.

**État : CONSTRUIT.** Fichiers dans `discord_bot/`. Demande un jeton de bot et deux identifiants de canal. Voir l'installation ci-dessous.

---

## Ce qu'il fait

| Sens | Ce qui se passe |
|---|---|
| Écosystème vers Discord | Tâches terminées ou échouées, alertes du disjoncteur, corrections, demandes d'approbation |
| Discord vers écosystème | Les commandes slash envoient des tâches, une @mention vise un type d'agent |
| Demandes d'approbation | Les tâches `approval_pending` envoient un message avec des boutons — un clic pour approuver ou rejeter |

---

## Fichiers

```
discord_bot/
 bot.py Main bot — slash commands, WS listener, approval views
 dashboard_client.py Async HTTP + WebSocket client for the dashboard API
 formatters.py Discord embed builders (task, status, agents, approval, error)
 config.py Settings loaded from .env
 requirements.txt discord.py, aiohttp, python-dotenv
 .env.example Copy .env, fill in token + channel IDs
```

---

## Commandes slash

| Commande | Description |
|---|---|
| `/task <description> [agent] [priority]` | Envoyer une tâche à l'orchestrateur |
| `/status` | Vue d'ensemble — agents, nombre de tâches, coût |
| `/agents` | Tous les agents enregistrés et leur état |
| `/tasks [status] [limit]` | Tâches récentes, avec filtre par état en option |
| `/approve <task_id>` | Approuver une tâche en attente |
| `/reject <task_id> [reason]` | Rejeter une tâche en attente |

---

## Envoi par @mention

Dans le canal des commandes, un message de la forme `@<agent_type> <instruction>` devient automatiquement une tâche :

```
@coder write unit tests for auth.py
@researcher find recent papers on RAG compression
@analyst summarise last week's task cost by agent
```

Types d'agents : `coder · researcher · analyst · writer · reviewer · planner · tester · devops · designer · summarizer · memory · orchestrator`

---

## Niveaux de notification

Régler `DISCORD_NOTIFY_LEVEL` dans `.env` :

| Niveau | Ce qui est publié |
|---|---|
| `QUIET` | Échecs, tâches de la file d'échecs, déclenchements du disjoncteur |
| `NORMAL` (par défaut) | + fins des tâches de priorité HIGH/CRITICAL + corrections |
| `VERBOSE` | Toutes les fins de tâches + corrections |

---

## Demandes d'approbation (base de la tâche 21)

Quand l'orchestrateur envoie une tâche avec `status: approval_pending` :
1. Le bot envoie un message avec les boutons approuver / rejeter
2. Tout utilisateur de `DISCORD_APPROVER_IDS` peut cliquer
3. Approuver : l'état de la tâche revient à `pending` (en file pour exécution)
4. Rejeter : l'état de la tâche devient `rejected`
5. Délai dépassé : rejet automatique après `DISCORD_APPROVAL_TIMEOUT` secondes

---

## Installation (5 étapes)

1. Aller sur https://discord.com/developers/applications , créer une nouvelle application, puis ouvrir Bot
2. Activer **Message Content Intent** dans Bot, Privileged Gateway Intents
3. Copier le jeton du bot dans `discord_bot/.env` sous le nom `DISCORD_BOT_TOKEN`
4. Inviter le bot sur votre serveur avec les portées `bot` + `applications.commands` et les droits `Send Messages · Embed Links · Read Message History`
5. Copier les identifiants de canal dans `DISCORD_NOTIFICATIONS_CHANNEL_ID` + `DISCORD_COMMANDS_CHANNEL_ID`

Puis lancer :
```bash
cd discord_bot
pip install -r requirements.txt
python bot.py
```

---

## Liaison avec le tableau de bord

Le bot se connecte au tableau de bord sur `http://localhost:8766` (modifiable avec `DASHBOARD_URL`).

- Lit : `GET /api/stats`, `/api/agents`, `/api/tasks`, `/api/events`
- Écrit : `POST /api/tasks` (envoyer), `PATCH /api/tasks/{id}` (approuver ou rejeter)
- Écoute : `ws://localhost:8766/ws` (événements en temps réel, reconnexion automatique)

L'adresse PATCH a été ajoutée à `dashboard/main.py` pendant cette construction.

---

## Notes liées

- [Dashboard](/notes/dashboard) — source des événements de toutes les notifications
- [Orchestration](/notes/orchestration) — envoie des tâches avec l'état `approval_pending`
- Approval Gates — description complète des demandes d'approbation (tâche 21)
- [Notification System](/notes/notification-system) — architecture générale des notifications (tâche 20)
- Remote Access — Tailscale + Discord = contrôle depuis l'école ou le téléphone
