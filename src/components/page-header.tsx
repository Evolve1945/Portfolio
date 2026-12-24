import type { ReactNode } from "react";
import { BackText } from "./back-text";

/** Coloured band at the top of a page: it separates the title from the content below. */
export function PageBand({
  children,
  words,
  narrow = false,
}: {
  children: ReactNode;
  /** Text shown faintly at the back. */
  words: string;
  /** Lines the band up with pages that use the narrow reading column. */
  narrow?: boolean;
}) {
  return (
    <header className="on-plum relative isolate overflow-hidden rounded-b-[1.75rem]">
      <BackText text={words} lines={3} />
      <div className={`mx-auto px-5 py-14 sm:py-20 ${narrow ? "max-w-3xl" : "max-w-6xl"}`}>{children}</div>
    </header>
  );
}

export function PageHeader({
  kicker,
  title,
  intro,
  narrow,
}: {
  kicker: string;
  title: string;
  intro?: string;
  narrow?: boolean;
}) {
  return (
    <PageBand words={intro ?? title} narrow={narrow}>
      <p className="kicker">{kicker}</p>
      <h1 className="mt-3 font-display text-5xl tracking-tight sm:text-6xl">{title}</h1>
      {intro ? <p className="mt-5 max-w-2xl text-lg leading-relaxed">{intro}</p> : null}
    </PageBand>
  );
}
