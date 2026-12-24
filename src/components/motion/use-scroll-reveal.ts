import { useEffect, type RefObject } from "react";

/**
 * Marks the children of a list with `data-shown` one by one as the reader scrolls down, and
 * unmarks them on the way up. The list gets `data-live` while this runs, so without
 * JavaScript, or with reduced motion, everything is simply visible.
 */
export function useScrollReveal(
  list: RefObject<HTMLElement | null>,
  { at = 0.72, watch }: { at?: number; watch?: unknown } = {},
) {
  useEffect(() => {
    const el = list.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = [...el.children] as HTMLElement[];
    el.toggleAttribute("data-live", true);

    const update = () => {
      const line = window.innerHeight * at;
      const atEnd =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const box = el.getBoundingClientRect();
      // Read every position first, then write, so the browser computes the layout once.
      const shown = items.map((item, i) => {
        // The first item is always there, so the page never opens on an empty list.
        if (i === 0 || atEnd) return true;
        const r = item.getBoundingClientRect();
        // In a grid, the next column comes a little later than the one before it.
        return r.top + (r.left - box.left) * 0.2 < line;
      });
      items.forEach((item, i) => item.toggleAttribute("data-shown", shown[i]));
      const drawn = atEnd ? 1 : Math.min(1, Math.max(0, (line - box.top) / box.height));
      el.style.setProperty("--drawn", drawn.toFixed(3));
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      el.removeAttribute("data-live");
    };
  }, [list, at, watch]);
}
