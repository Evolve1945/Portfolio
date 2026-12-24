import type { Bilingual } from "./taxonomy";

/** The 23 agents of Ecosystem, reworded from its own dashboard. Shown on the home-page map. */
export const agents: { name: string; role: Bilingual }[] = [
  { name: "architect", role: { en: "Designs the structure of the system.", fr: "Conçoit la structure du système." } },
  { name: "coder", role: { en: "Writes features and fixes.", fr: "Écrit les fonctionnalités et les correctifs." } },
  { name: "reviewer", role: { en: "Reviews changes for errors and style.", fr: "Relit les changements : erreurs et style." } },
  { name: "tester", role: { en: "Runs the tests and repairs them.", fr: "Lance les tests et les répare." } },
  { name: "devops", role: { en: "Looks after deployment and environments.", fr: "S'occupe du déploiement et des environnements." } },
  { name: "security", role: { en: "Scans the code for flaws and exposed secrets.", fr: "Cherche les failles et les secrets exposés dans le code." } },
  { name: "researcher", role: { en: "Looks things up quickly and sums up documentation.", fr: "Fait des recherches rapides et résume la documentation." } },
  { name: "documenter", role: { en: "Writes and maintains the documentation.", fr: "Rédige et entretient la documentation." } },
  { name: "analyst", role: { en: "Follows metrics, records and costs.", fr: "Suit les mesures, les registres et les coûts." } },
  { name: "vision", role: { en: "Understands screenshots and images.", fr: "Comprend les captures d'écran et les images." } },
  { name: "memory", role: { en: "Extracts facts and recalls them.", fr: "Extrait des faits et s'en souvient." } },
  { name: "writer", role: { en: "Drafts notes, changelogs and longer texts.", fr: "Rédige notes, journaux de changements et textes longs." } },
  { name: "summarizer", role: { en: "Condenses long texts.", fr: "Condense les textes longs." } },
  { name: "designer", role: { en: "Prepares interface mockups and reviews designs.", fr: "Prépare des maquettes et relit les designs." } },
  { name: "executor", role: { en: "Applies approved changes safely.", fr: "Applique sans risque les changements approuvés." } },
  { name: "monitor", role: { en: "Watches that everything is running, and alerts.", fr: "Vérifie que tout tourne, et alerte." } },
  { name: "planner", role: { en: "Breaks a goal down into ordered tasks.", fr: "Découpe un objectif en tâches ordonnées." } },
  { name: "scheduler", role: { en: "Handles recurring jobs, retries and failed tasks.", fr: "Gère les tâches récurrentes, les reprises et les échecs." } },
  { name: "vault-security", role: { en: "Controls who can access the notes vault.", fr: "Contrôle les accès au coffre de notes." } },
  { name: "vault-curator", role: { en: "Sorts and organises the notes vault.", fr: "Trie et organise le coffre de notes." } },
  { name: "repo-scout", role: { en: "Maps the code and hunts for dead parts.", fr: "Cartographie le code et traque les parties mortes." } },
  { name: "processor", role: { en: "Extracts content from large batches of documents.", fr: "Extrait le contenu de gros lots de documents." } },
  { name: "deep-researcher", role: { en: "Researches on the web, with sources.", fr: "Fait des recherches sur le web, avec les sources." } },
];
