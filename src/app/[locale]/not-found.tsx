import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PageBand } from "@/components/page-header";

const LINKS = [
  { href: "/", key: "home" },
  { href: "/projects", key: "projects" },
  { href: "/contact", key: "contact" },
] as const;

export default function NotFound() {
  const t = useTranslations("nav");
  return (
    <PageBand words="404 404 404 404 404 404">
      <h1 className="font-display text-7xl tracking-tight sm:text-8xl">404</h1>
      <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-lg">
        {LINKS.map((link) => (
          <li key={link.key}>
            <Link href={link.href} className="line-link">{t(link.key)}</Link>
          </li>
        ))}
      </ul>
    </PageBand>
  );
}
