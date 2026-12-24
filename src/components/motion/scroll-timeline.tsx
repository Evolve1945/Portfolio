"use client";

import { useRef, type ReactNode } from "react";
import css from "./scroll-timeline.module.css";
import { useScrollReveal } from "./use-scroll-reveal";

/** A list whose points appear one by one as the reader scrolls down, and leave on the way up. */
export function ScrollTimeline({ children }: { children: ReactNode }) {
  const list = useRef<HTMLOListElement>(null);
  useScrollReveal(list);
  return <ol ref={list} className={css.timeline}>{children}</ol>;
}
