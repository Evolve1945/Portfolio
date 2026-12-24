"use client";

import { useEffect, useRef, type ReactNode } from "react";
import css from "./scroll-timeline.module.css";

/**
 * A list whose points appear one by one as the reader scrolls down, and leave again on the
 * way up. Without JavaScript, or with reduced motion, every point is simply visible.
 */
export function ScrollTimeline({ children }: { children: ReactNode }) {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const ol = list.current;
    if (!ol || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const points = [...ol.children] as HTMLElement[];
    ol.dataset.live = "";

    const update = () => {
      const line = window.innerHeight * 0.72;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const box = ol.getBoundingClientRect();
      points.forEach((point, i) => {
        // The first point is always there, so the page never opens on an empty list.
        const shown = i === 0 || atEnd || point.getBoundingClientRect().top < line;
        point.toggleAttribute("data-shown", shown);
      });
      const drawn = atEnd ? 1 : Math.min(1, Math.max(0, (line - box.top) / box.height));
      ol.style.setProperty("--drawn", drawn.toFixed(3));
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      delete ol.dataset.live;
    };
  }, []);

  return <ol ref={list} className={css.timeline}>{children}</ol>;
}
