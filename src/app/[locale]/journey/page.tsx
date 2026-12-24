import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/page-header";
import { namedPageMetadata } from "@/lib/seo";
import { ScrollTimeline } from "@/components/motion/scroll-timeline";
import { projects } from "@/data/projects";
import { complexityLabel, type Complexity } from "@/data/taxonomy";

const complexityRank: Record<Complexity, number> = {
  foundational: 0,
  applied: 1,
  advanced: 2,
};

const learnedLabel: Record<Locale, string> = {
  en: "Learned: ",
  fr: "Appris : ",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return namedPageMetadata(params, "journey");
}

export default async function JourneyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const l = locale as Locale;
  const t = await getTranslations("pages.journey");

  const items = [...projects].sort(
    (a, b) =>
      a.year.localeCompare(b.year) ||
      complexityRank[a.complexity] - complexityRank[b.complexity],
  );

  return (
    <>
      <PageHeader kicker={t("kicker")} title={t("title")} intro={t("intro")} narrow />

      <div className="mx-auto max-w-3xl px-5 py-20">
        <ScrollTimeline>
          {items.map((p) => (
            <li key={p.slug}>
              <span
                className="absolute -left-[7px] top-1 h-4 w-4 rounded-full border-4 border-background bg-accent"
                aria-hidden
              />
              <div className="flex items-center gap-3">
                <span className="font-mono text-lg text-foreground">{p.year}</span>
                <span className="font-mono text-sm text-muted">
                  {complexityLabel[p.complexity][l]}
                </span>
              </div>
              <h2 className="mt-1 font-display text-3xl tracking-tight">
                <Link
                  href={`/projects/${p.slug}`}
                  className="transition-colors hover:text-link"
                >
                  {p.name}
                </Link>
              </h2>
              <p className="mt-2 text-lg">{p.tagline[l]}</p>
              <p className="mt-3 leading-relaxed text-muted">
                <b className="font-medium text-foreground">{learnedLabel[l]}</b>
                {p.learned[l].join(" ")}
              </p>
            </li>
          ))}
        </ScrollTimeline>
      </div>
    </>
  );
}
