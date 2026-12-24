import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { site } from "@/data/site";

/** Title, description and addresses of one page. `path` has no language, e.g. "/about" ("" for home). */
export async function pageMetadata({
  locale,
  path,
  title,
  description,
}: {
  locale: string;
  path: string;
  title?: string;
  description?: string;
}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "meta" });
  const text = description ?? t("description");
  const shared = { title: title ? `${title} — ${site.name}` : t("title"), description: text };
  const image = { url: `/${locale}/opengraph-image`, width: 1200, height: 630, alt: site.name };
  return {
    ...(title ? { title } : {}),
    description: text,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: { fr: `/fr${path}`, en: `/en${path}`, "x-default": `/fr${path}` },
    },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: locale === "fr" ? "fr_FR" : "en_US",
      url: `/${locale}${path}`,
      images: [image],
      ...shared,
    },
    twitter: { card: "summary_large_image", images: [image], ...shared },
  };
}

/** The same, for a page whose title and introduction are in messages/ under `pages`. */
export async function namedPageMetadata(params: Promise<{ locale: string }>, name: string) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages" });
  return pageMetadata({ locale, path: `/${name}`, title: t(`${name}.title`), description: t(`${name}.intro`) });
}
