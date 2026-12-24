import data from "../../content/note-cards.json";
import type { Locale } from "@/i18n/routing";
import type { NoteMeta } from "@/lib/notes";

/** The kinds of notes, in the order of the tabs. Each has its own covers in public/notes. */
export const noteTypes = {
  agents: { en: "Agents", fr: "Agents" },
  memory: { en: "Memory", fr: "Mémoire" },
  interface: { en: "Interface", fr: "Interface" },
  tools: { en: "Tools", fr: "Outils" },
  reliability: { en: "Reliability", fr: "Fiabilité" },
  models: { en: "Models", fr: "Modèles" },
  messages: { en: "Messages", fr: "Messages" },
  quality: { en: "Quality", fr: "Qualité" },
} satisfies Record<string, Record<Locale, string>>;
export type NoteType = keyof typeof noteTypes;

export interface NoteCard {
  slug: string;
  title: string;
  type: NoteType;
  summary: string;
  tags: string[];
  cover: { src: string; screenshot: boolean; lift?: string };
}

type Entry = { type: string; tags: string[]; en: string; fr: string; image?: string; lift?: string };
const cards = data.cards as Record<string, Entry | undefined>;
const tagNames = data.tags as Record<string, Record<Locale, string> | undefined>;
const COVERS = 4;

/** A note that was just synced has no written card yet: it uses its own first lines and tags. */
export function getNoteCard(note: NoteMeta, locale: Locale, variant = 0): NoteCard {
  const entry = cards[note.slug];
  const type = entry && entry.type in noteTypes ? (entry.type as NoteType) : "quality";
  return {
    slug: note.slug,
    title: note.title,
    type,
    summary: entry?.[locale] ?? note.summary,
    tags: entry ? entry.tags.map((t) => tagNames[t]?.[locale] ?? t) : note.tags.slice(0, 2),
    cover: entry?.image
      ? { src: `/projects/ecosystem/${entry.image}`, screenshot: true, lift: entry.lift }
      : { src: `/notes/${type}-${(variant % COVERS) + 1}.svg`, screenshot: false },
  };
}

/** Every card, one type after the other in turn, so that neighbours look different. */
export function getNoteCards(notes: NoteMeta[], locale: Locale): NoteCard[] {
  const order = Object.keys(cards);
  const rank = (slug: string) => (order.includes(slug) ? order.indexOf(slug) : order.length);
  const sorted = [...notes].sort((a, b) => rank(a.slug) - rank(b.slug));
  const lists = (Object.keys(noteTypes) as NoteType[]).map((type) => {
    let drawn = 0;
    return sorted
      .filter((note) => getNoteCard(note, locale).type === type)
      .map((note) => {
        const card = getNoteCard(note, locale, drawn);
        if (!card.cover.screenshot) drawn += 1;
        return card;
      });
  });
  const longest = Math.max(...lists.map((list) => list.length));
  return Array.from({ length: longest }, (_, i) => lists.flatMap((list) => list[i] ?? [])).flat();
}
