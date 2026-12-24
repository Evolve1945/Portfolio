> Les identifiants d'application OAuth pour la connexion au tableau de bord et les opérations git de l'agent coder.

---

## Objectif

GitHub a deux rôles dans l'écosystème :

1. **Connexion au tableau de bord** — OAuth 2.0, pour que le tableau de bord ne soit pas ouvert à tout le réseau. On se connecte avec GitHub, et l'accès est donné si le nom d'utilisateur figure dans la liste autorisée de `dashboard/auth.py`.

2. **Opérations git de l'agent coder** — il peut enregistrer, créer une branche et envoyer du code dans le dépôt Ecosystem pour terminer une tâche. Les identifiants sont dans le coffre et n'apparaissent jamais dans les instructions.

---

## Configuration

| Variable | Objectif |
|---|---|
| `GITHUB_CLIENT_ID` | Identifiant client de l'application OAuth |
| `GITHUB_CLIENT_SECRET` | Secret client de l'application OAuth |
| `GITHUB_REDIRECT_URI` | Adresse de retour — doit correspondre aux réglages de l'application sur GitHub |
| `GITHUB_ALLOWED_USERS` | Noms d'utilisateur GitHub autorisés, séparés par des virgules |

À définir dans `.env` à la racine du projet. Le tableau de bord les lit avec `os.getenv()` au démarrage.

---

## Déroulement OAuth

1. L'utilisateur ouvre le tableau de bord et est redirigé vers `https://github.com/login/oauth/authorize`
2. GitHub l'identifie et le renvoie vers `GITHUB_REDIRECT_URI` avec un `code`
3. Le tableau de bord échange le `code` contre un jeton d'accès à `https://github.com/login/oauth/access_token`
4. Il demande `/user` à l'API GitHub pour obtenir le nom d'utilisateur
5. Si ce nom est dans `GITHUB_ALLOWED_USERS`, un cookie de session est créé

---

## Ce qui ne marche plus sans GitHub

- La connexion échoue : personne ne peut s'identifier, et le tableau de bord devient inaccessible depuis le navigateur.
- Les opérations git de l'agent coder échouent en silence : les tâches se terminent, mais le code n'est pas enregistré.

L'orchestrateur et le réseau d'agents n'ont pas besoin de GitHub OAuth : seule la connexion au tableau de bord en dépend.

---

## Notes liées

- [Dashboard](/notes/dashboard) — le tableau de bord qui utilise la connexion GitHub
- [Anthropic API](/notes/anthropic-api) — identifiants du principal fournisseur de modèles
- Claude-Ecosystem/Components/Security/Credential Manager — là où les identifiants sont stockés
