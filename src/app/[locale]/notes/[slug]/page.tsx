import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { PageBand } from "@/components/page-header";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getNotes, getNote, noteTitle } from "@/lib/notes";
import { getNoteCard, noteTypes } from "@/lib/note-cards";
import { Markdown } from "@/components/markdown";
import { pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return getNotes().map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const data = getNote(slug);
  if (!data) return { title: "404", robots: { index: false } };
  return pageMetadata({
    locale,
    path: `/notes/${slug}`,
    title: `${data.meta.title} — Notes`,
    description: getNoteCard(data.meta, locale as Locale).summary || undefined,
  });
}

export default async function NotePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const l = locale as Locale;
  const data = getNote(slug, l);
  if (!data) notFound();
  const { meta, content, lang } = data;
  const card = getNoteCard(meta, l);

  return (
    <article>
      <PageBand words={card.summary || meta.title} narrow>
      <Link
        href="/notes"
        className="inline-flex items-center gap-1.5 text-sm line-link"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        {l === "fr" ? "Toutes les notes" : "All notes"}
      </Link>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <span className="kicker">{noteTypes[card.type][l]}</span>
        {card.tags.filter((tag) => tag !== noteTypes[card.type][l]).map((tag) => (
          <span key={tag} className="font-mono text-[0.82rem] text-faint">
            {tag}
          </span>
        ))}
      </div>

      <h1 lang="en" className="mt-3 font-display text-4xl tracking-tight">{meta.title}</h1>
      </PageBand>

      <div className="mx-auto max-w-3xl px-5 pb-16 pt-10">
      {lang !== l ? (
        <p className="mb-8 text-sm text-muted">Cette note est rédigée en anglais.</p>
      ) : null}
      <div lang={lang}>
        <Markdown>{content}</Markdown>
      </div>

      {meta.backlinks.length > 0 ? (
        <div className="mt-12 border-t border-border pt-6">
          <span className="kicker">{l === "fr" ? "Lié depuis" : "Linked from"}</span>
          <ul lang="en" className="mt-3 space-y-1.5">
            {meta.backlinks.map((s) => (
              <li key={s}>
                <Link
                  href={`/notes/${s}`}
                  className="text-sm text-link hover:underline"
                >
                  {noteTitle(s)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      </div>
    </article>
  );
}
