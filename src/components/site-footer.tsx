import { useTranslations } from "next-intl";
import { Mail, Check } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { site } from "@/data/site";
import { GithubMark, LinkedinMark } from "./brand-icons";
import { BackText } from "./back-text";
import { CopyEmail } from "./copy-email";

const FOOTER_LINKS = [
  "about",
  "projects",
  "skills",
  "journey",
  "notes",
  "now",
  "cv",
  "contact",
] as const;

export function SiteFooter() {
  const t = useTranslations("footer");
  const home = useTranslations("home");
  const ui = useTranslations("ui");
  const nav = useTranslations("nav");
  const year = 2026; // build-time constant; date APIs are unavailable in this sandbox

  return (
    <footer>
      {/* Contact CTA — shown on every page */}
      <div className="on-plum relative isolate overflow-hidden rounded-t-[1.75rem]">
        <BackText text={home("status")} lines={2} />
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-5 py-16 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-2xl font-display text-3xl leading-tight tracking-tight sm:text-4xl">
            {home("status")}
          </p>
          <CopyEmail
            email={site.email}
            subject={ui("emailSubject")}
            label={ui("emailMe")}
            copiedLabel={ui("emailCopied")}
            icon={<Mail className="h-4 w-4" aria-hidden />}
            className="sweep !inline-flex shrink-0 items-center gap-2"
          />
        </div>
      </div>

      <div className="on-deep">
      {/* Footer nav — makes every page (incl. Contact) reachable + crawlable. */}
      <nav className="mx-auto flex max-w-6xl flex-wrap gap-x-5 gap-y-2 px-5 pt-9 text-muted">
        {FOOTER_LINKS.map((key) => (
          <Link
            key={key}
            href={`/${key}`}
            className="line-link py-1"
          >
            {nav(key)}
          </Link>
        ))}
        <Link
          href="/privacy"
          className="line-link py-1"
        >
          {t("privacy")}
        </Link>
      </nav>

      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 pb-9 pt-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md leading-relaxed">
          {t("built")} {t("jammer")}
        </p>

        <div className="flex items-center gap-3">
          <span className="kicker mr-1 hidden sm:inline">
            © {year} {t("rights")}
          </span>
          <a
            href={site.githubUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className="icon-button"
          >
            <GithubMark className="h-4 w-4" />
          </a>
          <a
            href={site.linkedin}
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn"
            className="icon-button"
          >
            <LinkedinMark className="h-4 w-4" />
          </a>
          <CopyEmail
            email={site.email}
            subject={ui("emailSubject")}
            copiedLabel={ui("emailCopied")}
            ariaLabel={ui("emailMe")}
            icon={<Mail className="h-4 w-4" aria-hidden />}
            copiedIcon={<Check className="h-4 w-4" aria-hidden />}
            className="icon-button"
          />
        </div>
      </div>
      </div>
    </footer>
  );
}
