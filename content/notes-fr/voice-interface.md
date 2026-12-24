> On envoie un message vocal sur Telegram : l'écosystème le transcrit, en fait une tâche structurée, l'exécute et peut répondre à voix haute. Le tout sans les mains.

**État** : [construit] 2026-05-25 (session 47). Fichiers : `orchestrator/notifier/voice.py` (VoiceHandler), `orchestrator/notifier/telegram_commands.py` (on_voice, _handle_voice, commande /task), `orchestrator/orchestrator.py` (fonction partagée _tg_submit).

**Nécessaire en conditions réelles** : OPENAI_API_KEY (transcription Whisper), déjà configurée. ELEVENLABS_KEY facultative (réponse vocale). Pour tester, envoyer un message vocal au bot Telegram.

---

## Pipeline

```
Evo sends Telegram voice message
 │
 ▼
Telegram Bot receives audio file
 │
 ▼
Whisper API transcribes to text
 │
 ▼
Prompt Converter structures the request
 │
 ▼
[Orchestration](/notes/orchestration) dispatches to correct agent(s)
 │
 ▼
Task completes result text
 │
 ▼
ElevenLabs TTS converts result to audio
 │
 ▼
Telegram Bot sends voice reply to Evo
```

---

## Composants

| Composant | Outil | Objectif |
|---|---|---|
| Entrée vocale | API du bot Telegram | Recevoir le fichier audio d'Evo |
| Transcription | OpenAI Whisper | Audio vers texte |
| Mise en forme de la tâche | Prompt Converter | Texte vers tâche .md structurée |
| Envoi | [Orchestration](/notes/orchestration) | Diriger vers le bon agent |
| Synthèse vocale | API ElevenLabs | Texte vers voix naturelle |
| Livraison vocale | API du bot Telegram | Envoyer la réponse audio |

---

## Identifiants nécessaires

- `ELEVENLABS_KEY` — déjà dans le Credential Manager
- `OPENAI_API_KEY` — pour la transcription Whisper
- Jeton de bot Telegram — nouveau, créé avec @BotFather

---

## Exemples d'usage

- « Cherche les 3 principaux concurrents de Notion et envoie-moi un résumé »
- « Lance une revue de code du module d'authentification »
- « Qu'a fait l'agent coder aujourd'hui ? »
- « Approuve le déploiement en attente »

---

## Notes techniques

- L'API Whisper utilise `OPENAI_API_KEY` : rien d'autre à installer une fois la clé configurée
- ElevenLabs demande une clé à part, `ELEVENLABS_KEY` ; l'offre la moins chère (gratuite) donne 10,000 caractères/mois
- La boucle `getUpdates` de `telegram_commands.py` reçoit déjà les messages vocaux : ce sont des objets `voice` avec un `file_id` à télécharger par la Files API
- Les réponses vocales d'ElevenLabs s'envoient avec l'adresse `sendAudio` de Telegram

## Plan de réalisation

1. Étendre `telegram_commands.py` pour reconnaître les messages `voice`
2. Télécharger l'audio avec l'adresse `getFile` de Telegram et `urllib.request`
3. Envoyer l'audio à OpenAI Whisper (adresse `audio/transcriptions`) pour obtenir le texte
4. Donner la transcription au planificateur, ou directement à l'adresse `/task` de l'orchestrateur
5. À la fin de la tâche, envoyer le texte à ElevenLabs, `/v1/text-to-speech/{voice_id}`
6. Envoyer le MP3 reçu avec `sendAudio` de Telegram

## Notes liées

- [Notification System](/notes/notification-system) — base du bot Telegram (déjà en service)
- Features/Planned/Tailscale VPN — accès distant sécurisé nécessaire avant d'activer les réponses audio
- Components/Security/Approval Gates — approuver ou rejeter à la voix
