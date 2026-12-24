"use client";

import { useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import {
  Blocks,
  BookOpen,
  Coins,
  LayoutDashboard,
  ListChecks,
  MessageSquare,
  Network,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useScrollReveal } from "@/components/motion/use-scroll-reveal";
import type { NoteCard, NoteType } from "@/lib/note-cards";
import css from "./notes-board.module.css";

const icons: Record<NoteType, LucideIcon> = {
  agents: Network,
  memory: BookOpen,
  interface: LayoutDashboard,
  tools: Blocks,
  reliability: ShieldCheck,
  models: Coins,
  messages: MessageSquare,
  quality: ListChecks,
};

/** The notes as picture cards, with one tab per type. Cards arrive with the scroll. */
export function NotesBoard({
  cards,
  tabs,
  labels,
}: {
  cards: NoteCard[];
  tabs: { type: NoteType; name: string }[];
  labels: { title: string; all: string };
}) {
  const [type, setType] = useState<NoteType | null>(null);
  const section = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  useScrollReveal(list, { at: 0.86, watch: type });

  const choose = (next: NoteType | null) => {
    setType(next);
    // Far down the list, a new choice starts again from its first card.
    const top = section.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) section.current?.scrollIntoView({ block: "start" });
  };

  const shown = type ? cards.filter((c) => c.type === type) : cards;
  const all: { type: NoteType | null; name: string }[] = [
    { type: null, name: labels.all },
    ...tabs,
  ];

  return (
    <section ref={section} className={css.board} aria-labelledby="notes-board-title">
      <h2 id="notes-board-title" className="font-display text-3xl tracking-tight">
        {labels.title}
      </h2>
      <div className={css.tabs} role="group" aria-labelledby="notes-board-title">
        {all.map((tab) => {
          const Icon = tab.type ? icons[tab.type] : null;
          const count = tab.type
            ? cards.filter((c) => c.type === tab.type).length
            : cards.length;
          return (
            <button
              key={tab.name}
              type="button"
              aria-pressed={tab.type === type}
              onClick={() => choose(tab.type)}
            >
              {Icon ? <Icon size={16} aria-hidden /> : null}
              {tab.name} <span>{count}</span>
            </button>
          );
        })}
      </div>

      <ul ref={list} key={type ?? "all"} className={css.grid}>
        {shown.map((card) => {
          const Icon = icons[card.type];
          const shot = card.cover.screenshot;
          return (
            <li key={card.slug}>
              <Link href={`/notes/${card.slug}`} className={css.card}>
                <div
                  className={shot ? `${css.cover} ${css.screenshot}` : css.cover}
                  style={{ "--lift": card.cover.lift } as CSSProperties}
                >
                  {(shot ? [card.cover.src] : [card.cover.src, card.cover.src.replace("/notes/", "/notes/light/")]).map(
                    (src, i, both) => (
                      <Image
                        key={src}
                        src={src}
                        alt=""
                        // A drawn cover has one picture per theme; the hidden one is not downloaded.
                        className={both.length < 2 ? undefined : i ? "dark:hidden" : "hidden dark:block"}
                        width={shot ? 1200 : 800}
                        height={shot ? 635 : 416}
                        sizes="(min-width: 768px) 700px, 130vw"
                      />
                    ),
                  )}
                </div>
                <div className={css.text}>
                  <h3>
                    <Icon size={18} aria-hidden />
                    {card.title}
                  </h3>
                  <p>{card.summary}</p>
                  <div className={css.tags}>
                    {card.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
