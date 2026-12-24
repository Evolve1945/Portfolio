"use client";

import { useEffect, useRef } from "react";
import { Link } from "@/i18n/navigation";
import { startSystemMap, type MapCopy } from "./system-map-engine";
import css from "./system-map.module.css";

export interface SystemMapProps extends MapCopy {
  title: string;
  hintLead: string;
  hint: string;
  jammerLabel: string;
  listLabel: string;
  silence: string;
  close: string;
  more: string;
}

/** Ecosystem's 23 agents, and Mute's jammer in the role of its circuit breaker. */
export function SystemMap(p: SystemMapProps) {
  const map = useRef<HTMLDivElement>(null);
  const copy = JSON.stringify({
    roles: p.roles, names: p.names, about: p.about, pause: p.pause, play: p.play, nobody: p.nobody,
    failing: p.failing, silenced: p.silenced, back: p.back, placed: p.placed,
  } satisfies MapCopy);

  useEffect(() => {
    const root = map.current;
    if (!root) return;
    const part = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-part="${name}"]`)!;
    return startSystemMap(
      {
        map: root, canvas: part("canvas"), title: part("title"), caption: part("caption"), status: part("status"),
        about: part("about"), hint: part("hint"), jammer: part("jammer"), pause: part("pause"),
        silence: part("silence"), close: part("close"),
        nodes: [...root.querySelectorAll<HTMLButtonElement>("[data-part=node]")],
      },
      JSON.parse(copy) as MapCopy,
    );
  }, [copy]);

  return (
    <div ref={map} className={css.map}>
      <canvas data-part="canvas" aria-hidden />
      <p data-part="title" className={css.title}>{p.title}</p>
      <div className={css.nodes} role="group" aria-label={p.listLabel}>
        {p.names.map((name, i) => (
          <button key={name} type="button" data-part="node" className={css.node} tabIndex={i ? -1 : 0}
            aria-pressed="false" aria-label={`${name}. ${p.roles[i]}`} />
        ))}
      </div>
      <button type="button" data-part="jammer" className={css.jammer} aria-label={p.jammerLabel} />
      <div data-part="caption" className={css.caption}>
        <p data-part="status" className={css.status} />
        <p data-part="about" className={css.about}>{p.about}</p>
        <p className={css.actions}>
          <span data-part="hint" className={css.live}><b>{p.hintLead}</b> {p.hint}</span>
          <button type="button" data-part="silence" hidden>{p.silence}</button>
          <button type="button" data-part="close" hidden>{p.close}</button>
          <button type="button" data-part="pause" className={css.live}>{p.pause}</button>
          <Link href="/notes/circuit-breaker">{p.more}</Link>
        </p>
      </div>
    </div>
  );
}
