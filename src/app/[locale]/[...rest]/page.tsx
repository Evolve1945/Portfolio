import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

export const metadata = { title: "404", robots: { index: false } };

// Nothing to build in advance; an unknown address is rendered on its first visit, like a project page.
export function generateStaticParams() {
  return [];
}

/** Any address that no other page answers: shows not-found.tsx inside the site, in its language. */
export default async function UnknownPage({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);
  notFound();
}
