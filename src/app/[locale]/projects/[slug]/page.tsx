import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { PageBand } from "@/components/page-header";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { projects, getProject } from "@/data/projects";
import { complexityLabel, themeLabel, sectionLabel } from "@/data/taxonomy";
import { getRepoStats } from "@/lib/github";
import { readExcerpt } from "@/lib/excerpts";
import { Markdown } from "@/components/markdown";
import { pageMetadata } from "@/lib/seo";
import { ProjectMedia } from "@/components/project-media";
import { site } from "@/data/site";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = getProject(slug);
  // The root layout's title template already appends the site name.
  if (!p) return { title: "404", robots: { index: false } };
  return pageMetadata({ locale, path: `/projects/${slug}`, title: p.name, description: p.tagline[locale as Locale] });
}

const heading = "font-display text-2xl tracking-tight";

const traceNote: Record<Locale, string> = {
  en: "Commit activity, languages and last-active date are wired in by the daily GitHub pipeline.",
  fr: "L'activité de commits, les langages et la dernière activité sont injectés par le pipeline GitHub quotidien.",
};

const traceLabels: Record<
  Locale,
  { commits: string; language: string; stars: string; active: string }
> = {
  en: { commits: "Commits by me", language: "Top language", stars: "Stars", active: "Last active" },
  fr: { commits: "Commits de moi", language: "Langage", stars: "Étoiles", active: "Dernière activité" },
};

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const l = locale as Locale;
  const p = getProject(slug);
  if (!p) notFound();

  const ui = await getTranslations("ui");
  const repoUrl = p.repo ? `${site.githubUrl}/${p.repo}` : p.url;
  const stats = getRepoStats(p.repo);
  const tl = traceLabels[l];
  const isPrivate = !!p.private;

  const sections: { key: keyof typeof sectionLabel; paras: string[] }[] = [
    { key: "context", paras: p.context[l] },
    { key: "built", paras: p.built[l] },
    { key: "challenges", paras: p.challenges[l] },
    { key: "limits", paras: p.limits[l] },
    { key: "learned", paras: p.learned[l] },
    { key: "consolidate", paras: p.consolidate[l] },
  ];

  return (
    <article>
      <PageBand words={p.tagline[l]} narrow>
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 text-sm line-link"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        {ui("backToProjects")}
      </Link>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <span className="rounded border border-border px-1.5 py-0.5 font-mono text-[0.8rem] uppercase tracking-wider text-foreground">
          {complexityLabel[p.complexity][l]}
        </span>
        <span className="font-mono text-[0.82rem] uppercase tracking-wider text-faint">
          {themeLabel[p.theme][l]}
        </span>
        {p.aiAssisted ? (
          <span className="rounded border border-border px-1.5 py-0.5 font-mono text-[0.8rem] uppercase tracking-wider text-foreground">
            {ui("builtWithAi")}
          </span>
        ) : null}
      </div>

      <h1 className="mt-4 font-display text-4xl tracking-tight sm:text-5xl">
        {p.name}
      </h1>
      <p className="mt-3 text-lg leading-relaxed">{p.tagline[l]}</p>

      {p.credit ? (
        <p className="mt-3 text-sm text-muted">
          {l === "fr" ? "En binôme avec " : "With "}
          {p.credit.url ? (
            <a
              href={p.credit.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-link hover:underline"
            >
              {p.credit.name}
              <ExternalLink className="h-3 w-3" aria-hidden />
            </a>
          ) : (
            <span className="text-foreground">{p.credit.name}</span>
          )}
        </p>
      ) : null}
      </PageBand>

      <div className="mx-auto max-w-3xl px-5 pb-16 pt-6">

      {p.metrics?.length ? (
        <dl className={`mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border max-sm:[&>:last-child:nth-child(odd)]:col-span-2 ${p.metrics.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-4"}`}>
          {p.metrics.map((m, i) => (
            <div key={i} className="bg-surface px-4 py-4">
              <dt className="font-display text-2xl tracking-tight">{m.value}</dt>
              <dd className="kicker mt-1">{m.label[l]}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {repoUrl && !isPrivate ? (
        <a
          href={repoUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-5 inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm transition-colors hover:border-foreground/30"
        >
          {ui("viewRepo")}
          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
        </a>
      ) : null}

      {p.value?.[l]?.length ? (
        <section className="mt-8 rounded-xl border border-accent/30 bg-surface p-5">
          <h2 className={heading}>{sectionLabel.value[l]}</h2>
          <ul className="mt-3 space-y-2.5">
            {p.value[l].map((point, i) => (
              <li key={i} className="flex gap-2.5 leading-relaxed">
                <span
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                  aria-hidden
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {p.media?.length ? (
        <div className="mt-8">
          <ProjectMedia media={p.media} locale={l} />
        </div>
      ) : null}

      <div className="mt-10 space-y-8">
        {sections.map((s) => (
          <section key={s.key}>
            <h2 className={heading}>{sectionLabel[s.key][l]}</h2>
            <div className="mt-2 space-y-3 leading-relaxed">
              {s.paras.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </section>
        ))}

        {p.aiAssisted && p.defend ? (
          <section className="rounded-xl border border-border bg-surface p-5">
            <h2 className={heading}>{sectionLabel.defend[l]}</h2>
            <p className="mt-2 leading-relaxed">{p.defend[l]}</p>
          </section>
        ) : null}

        <div className="flex flex-wrap gap-2 pt-2">
          {p.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-border px-2.5 py-1 font-mono text-[0.82rem] text-muted"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {p.excerpts?.length ? (
        <div className="mt-12">
          <h2 className={heading}>
            {l === "fr" ? "Code sélectionné" : "Selected code"}
          </h2>
          <p className="mt-1 text-sm text-faint">
            {l === "fr"
              ? "Extraits autonomes, sans secret, d'un système privé."
              : "Standalone, secret-free excerpts from a private system."}
          </p>
          <div className="mt-4 space-y-6">
            {p.excerpts.map((ex) => {
              const code = readExcerpt(ex.file);
              if (!code) return null;
              return (
                <div key={ex.file}>
                  <p className="mb-2 font-mono text-[0.84rem] text-muted">{ex.label[l]}</p>
                  <Markdown>{"```" + ex.lang + "\n" + code + "\n```"}</Markdown>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {p.repo ? (
        <div className="mt-10 rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="kicker">
              {l === "fr" ? "Activité GitHub" : "GitHub activity"}
            </span>
            {isPrivate ? (
              <span className="kicker text-faint">
                {l === "fr" ? "dépôt privé" : "private"}
              </span>
            ) : (
              <a
                href={`${site.githubUrl}/${p.repo}`}
                target="_blank"
                rel="noreferrer"
                className="kicker transition-colors hover:text-foreground"
              >
                live · daily
              </a>
            )}
          </div>
          <p className="mt-2 font-mono text-sm">
            {site.github}/{p.repo}
          </p>
          {isPrivate ? (
            <p className="mt-1 text-sm text-faint">
              {l === "fr"
                ? "Code gardé privé. Seuls ces chiffres sont publiés."
                : "The code stays private. Only these numbers are published."}
            </p>
          ) : null}
          {stats ? (
            <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
              <div>
                <dt className="kicker">{tl.commits}</dt>
                <dd className="mt-1 font-display text-2xl tracking-tight">
                  {stats.myCommits}
                  {stats.commits > stats.myCommits ? (
                    <span className="text-base text-muted"> / {stats.commits}</span>
                  ) : null}
                </dd>
              </div>
              <div>
                <dt className="kicker">{tl.language}</dt>
                <dd className="mt-1 font-display text-2xl tracking-tight">
                  {stats.topLanguage ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="kicker">{tl.stars}</dt>
                <dd className="mt-1 font-display text-2xl tracking-tight">
                  {stats.stars}
                </dd>
              </div>
              <div>
                <dt className="kicker">{tl.active}</dt>
                <dd className="mt-1 font-display text-2xl tracking-tight">
                  {stats.myLastCommit ? stats.myLastCommit.slice(0, 10) : "—"}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="mt-1 text-sm leading-relaxed text-faint">
              {traceNote[l]}
            </p>
          )}
        </div>
      ) : null}
      </div>
    </article>
  );
}
