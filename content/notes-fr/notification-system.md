> Envoie en temps réel sur Discord et Telegram les alertes de tâches, de coût, de panne et les demandes d'approbation. Le principal canal de surveillance et de contrôle à distance.

---

## Composants

### Telegram Notifier — `orchestrator/notifier/telegram.py`

Le principal canal de notification. Utilise `urllib.request` de la bibliothèque standard Python, sans SDK externe (ADR-004).

**Fonctions clés :**

| Fonction | Quand elle est appelée | Ce qu'elle envoie |
|---|---|---|
| `send_alert(msg, level)` | Tout événement à signaler | Message Telegram en texte simple |
| `send_cost_warning(spend, cap, period)` | À 80% du plafond quotidien ou mensuel | Alerte de coût avec le montant actuel et le plafond |
| `send_crash_alert(service, reason, attempt)` | Panne d'un service détectée par le Watchdog | Nom du service, raison de la panne, nombre d'essais |
| `send_recovery_alert(service)` | Le service fonctionne à nouveau | Nom du service, rétablissement confirmé |
| `send_approval_request(task)` | Demande d'approbation déclenchée | Détails de la tâche, boutons approuver et rejeter |
| `weekly_briefing(stats)` | Lundi 08:00 UTC | Résumé hebdomadaire complet (voir plus bas) |

**Suppression des doublons (ADR-009) :**
- Les messages identiques envoyés en moins de 300 secondes (5 minutes) sont ignorés en silence
- Évite les rafales d'alertes quand une situation se répète (par exemple un budget presque atteint sur plusieurs tâches)
- 300s : assez court pour que les vraies nouveautés soient signalées vite

**Limitation du rythme :**
- Au moins 1.2 seconde entre deux envois
- Contrôlé par l'heure du dernier envoi avant chaque message

---

### Écoute des commandes Telegram — `orchestrator/notifier/telegram_commands.py`

Un thread en arrière-plan vérifie toutes les 5 secondes si des messages Telegram sont arrivés. Commandes disponibles :

| Commande | Action |
|---|---|
| `/approve <task_id>` | Approuver une tâche qui attend une confirmation |
| `/reject <task_id>` | Rejeter une tâche en attente |
| `/status` | Donner la longueur de la file, les agents actifs et l'état des disjoncteurs |
| `/budget` | Donner la dépense du jour par rapport au plafond |
| `/queue` | Lister les 5 prochaines tâches de la file |
| `/briefing` | Demander un résumé hebdomadaire immédiat (le même que celui du lundi) |

---

### Résumé hebdomadaire — `orchestrator/notifier/briefing.py`

Prépare et envoie le résumé automatique du lundi matin. Voir Features/Implemented/Weekly Briefing pour la documentation complète.

**Fonctions clés :**

| Fonction | Ce qu'il fait |
|---|---|
| `gather_weekly_stats()` | Lit 7 jours de journaux — compte les tâches par état, additionne les dépenses, calcule le taux de réussite des évaluations par agent |
| `send_weekly_briefing()` | Met en forme et envoie le résumé ; un marqueur évite un double envoi dans la même semaine ISO |

---

### Discord Webhook — `orchestrator/notifier/discord.py`

Un canal secondaire. Envoie les mêmes événements que Telegram par une adresse webhook. Indépendant du bot Discord : fonctionne même si `discord_bot` est en panne.

Définir `DISCORD_WEBHOOK_URL` dans `.env`. Utilisé par :
- Watchdog (alertes de panne et de rétablissement)
- BudgetGuard (alertes de coût)
- Demandes d'approbation (ouverture et fermeture)

---

## Points de liaison

| Composant | Ce qu'il signale |
|---|---|
| `watchdog.py` | Panne et rétablissement d'un service, watchdog en ligne ou hors ligne |
| `orchestrator/budget/guard.py` | Avertissement à 80%, plafond atteint |
| `orchestrator/gates/gate.py` | Demande ouverte (tâche en attente d'approbation), réponse à la demande |
| `orchestrator/evaluator/eval_agent.py` | Alerte quand le pass_rate des instructions est < 85% |
| `orchestrator/scheduler/scheduler.py` | Tâche planifiée lancée, terminée ou échouée |
| `orchestrator/notifier/briefing.py` | Résumé hebdomadaire du lundi |

---

## Variables d'environnement nécessaires

```env
TELEGRAM_BOT_TOKEN=... # from @BotFather
TELEGRAM_CHAT_ID=... # your personal chat ID
TELEGRAM_SILENT=false # set true to log without sending (testing)
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...
```

Les deux sont facultatives : le système continue de fonctionner s'il en manque une. Si aucune n'est définie, les alertes vont seulement dans le journal des événements.

---

## Limites connues

- Les commandes slash du bot Discord (`/approve`, `/reject`, `/status`) sont dans `discord_bot/bot.py`, à part du webhook : elles demandent que le bot Discord tourne.
- Les boutons d'approbation de Telegram fonctionnent, mais la réponse est traitée par la boucle d'interrogation et non par un webhook : le délai peut atteindre 5 secondes.
- Les messages venus de Discord et Telegram ne passent pas encore par le contrôle de confiance avant l'exécution des commandes (limite connue de la phase 6).

---

## Notes liées

- Features/Implemented/Telegram Notifications — documentation pour l'utilisateur
- Features/Implemented/Telegram Commands — liste des commandes
- Features/Implemented/Weekly Briefing — résumé automatique du lundi
- [Discord Bot](/notes/discord-bot) — documentation complète du bot Discord
- [Architecture Decision Records](/notes/architecture-decision-records) — ADR-004 (bibliothèque standard plutôt que python-telegram-bot), ADR-009 (durée de suppression des doublons)
