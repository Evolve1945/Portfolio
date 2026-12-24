import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { BackText } from "@/components/back-text";
import { SystemMap } from "@/components/systems/system-map";
import { agents } from "@/data/agents";
import { byRecency, projects } from "@/data/projects";
import { skillCategories, type SubSkill } from "@/data/skills";
import { complexityLabel, type SkillLevel } from "@/data/taxonomy";
import { site } from "@/data/site";
import { getGithub } from "@/lib/github";
import { pageMetadata } from "@/lib/seo";
import css from "./home.module.css";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata({ locale: (await params).locale, path: "" });
}

// Everything below comes from the data files, so the page follows them:
// GitHub numbers (refreshed daily), projects and skills.
const work = [...projects].sort(byRecency);

/** Text at the back of the first screen: real sentences from the case studies. */
const murmur = (l: Locale) =>
  work.map((p, i) => [...p.challenges[l], ...p.learned[l]].join(" ").slice(11 + i * 7, 81 + i * 7));

/** "Resilience patterns (circuit breakers…)" → "Resilience patterns"; "Multilingual — FR native…" → "FR native…" */
const short = (s: SubSkill, l: Locale) => s.name[l].split(" — ").at(-1)!.replace(/ \(.*\)$/, "");
const atLevel = (list: SubSkill[], ...levels: SkillLevel[]) => list.filter((s) => levels.includes(s.level));

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound(); // e.g. /favicon.ico lands on this route
  setRequestLocale(locale);
  const l = locale;
  const t = await getTranslations("home");
  const m = await getTranslations("map");
  const nav = await getTranslations("nav");
  const { totals, generatedAt } = getGithub();

  return (
    <div className={css.home}>
      <section className={css.hero}>
        <div className={css.murmur} aria-hidden>
          {murmur(l).map((line, i) => (
            <span key={i}>{line}</span>
          ))}
        </div>
        <div className={css.intro}>
          <p className={css.name}>{site.name}</p>
          <p className={css.status}>{t("status")}</p>
          <h1>{t("tagline")}</h1>
          <p className="max-w-[33em] text-muted">{t("intro")}</p>
          <p className={css.actions}>
            <Link href="/projects" className="sweep">{t("ctaProjects")}</Link>
            <Link href="/notes" className="sweep sweep-quiet">{t("ctaNotes")}</Link>
          </p>
        </div>
        <SystemMap
          title={m("title")}
          names={agents.map((a) => a.name)}
          roles={agents.map((a) => a.role[l])}
          about={m("about")}
          hintLead={m("hintLead")}
          hint={m("hint")}
          jammerLabel={m("jammerLabel")}
          listLabel={m("listLabel")}
          silence={m("silence")}
          close={m("close")}
          pause={m("pause")}
          play={m("play")}
          more={m("more")}
          nobody={m("nobody")}
          failing={m.raw("failing")}
          silenced={m.raw("silenced")}
          back={m.raw("back")}
          placed={m.raw("placed")}
        />
      </section>

      <section className={`on-paper ${css.numbers}`}>
        <div>
          <h2>{t("metricsTitle")}</h2>
          {generatedAt ? (
            <p className="kicker">
              {t("updated")} <time dateTime={generatedAt}>{generatedAt.slice(0, 10)}</time>
            </p>
          ) : null}
        </div>
        <dl>
          <div><dt>{t("repositories")}</dt><dd>{totals.repos}</dd></div>
          <div><dt>{t("myCommits")}</dt><dd>{totals.myCommits}</dd></div>
          <div><dt>{t("language")}</dt><dd>{totals.topLanguage ?? "—"}</dd></div>
        </dl>
      </section>

      <section className={css.section}>
        <h2>{t("flagshipTitle")}</h2>
        <p className={css.note}>{t("flagshipNote")}</p>
        <ul className={css.work}>
          {work.map((p) => (
            <li key={p.slug}>
              <Link href={`/projects/${p.slug}`}>
                <span className={css.bars} aria-hidden>
                  <i />
                  <i />
                  <i />
                </span>
                <h3>{p.name.replace(/ \(.*\)$/, "")}</h3>
                <p>{p.tagline[l]}</p>
                <span className={css.facts}>
                  {complexityLabel[p.complexity][l]}, {p.year}
                  <br />
                  {p.tags.slice(0, 3).join(", ")}
                </span>
                <i className={css.arrow} aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className={`on-mauve relative isolate ${css.section} ${css.skills}`}>
        <BackText text={skillCategories.flatMap((c) => c.subskills.map((s) => short(s, l))).join(" ")} />
        <h2>{t("skillsTitle")}</h2>
        <p className={css.note}>{t("skillsNote")}</p>
        <div className={css.rows}>
          {skillCategories.map((c) => {
            const learning = atLevel(c.subskills, "learning");
            return (
              <div key={c.id}>
                <h3>{c.title[l]}</h3>
                <div>
                  <p>
                    {[...atLevel(c.subskills, "confident"), ...atLevel(c.subskills, "practiced")].map((s, i) => (
                      <span key={s.name.en}>
                        {i ? ", " : ""}
                        {s.level === "confident" ? <b>{short(s, l)}</b> : short(s, l)}
                      </span>
                    ))}
                  </p>
                  {learning.length ? (
                    <p className="text-muted">
                      {t("skillsLearning")} {learning.map((s) => short(s, l)).join(", ")}
                    </p>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
        <Link href="/skills" className={css.more} aria-label={`${t("skillsAll")} (${nav("skills")})`}>
          {t("skillsAll")}
        </Link>
      </section>
    </div>
  );
}
