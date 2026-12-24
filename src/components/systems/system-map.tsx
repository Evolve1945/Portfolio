"use client";

import { useEffect, useRef, type CSSProperties } from "react";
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

type Point = [x: number, y: number, round?: boolean];
/** An outline in fractions of the panel, its marked corners rounded. */
function outline(points: Point[], rx: number, ry: number) {
  const toward = ([ax, ay]: Point, [bx, by]: Point) =>
    `${+(ax + Math.sign(bx - ax) * rx).toFixed(4)} ${+(ay + Math.sign(by - ay) * ry).toFixed(4)}`;
  return `${points
    .map((p, i) => {
      const command = i ? "L" : "M";
      if (!p[2]) return `${command}${p[0]} ${p[1]}`;
      const before = points[(i + points.length - 1) % points.length], after = points[(i + 1) % points.length];
      return `${command}${toward(p, before)}Q${p[0]} ${p[1]} ${toward(p, after)}`;
    })
    .join("")}Z`;
}
const WIDE = outline([[0.09, 0], [1, 0], [1, 1], [0.14, 1], [0.14, 0.82, true], [0, 0.82, true], [0, 0.56, true], [0.2, 0.56, true], [0.2, 0.34, true], [0.05, 0.34, true], [0.05, 0.16, true], [0.09, 0.16, true]], 0.022, 0.02);
const NARROW = outline([[0, 0.035, true], [0.38, 0.035, true], [0.38, 0, true], [1, 0, true], [1, 1], [0, 1]], 0.035, 0.017);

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
    <div ref={map} className={css.map}
      style={{ "--shape-wide": "url(#map-wide)", "--shape-narrow": "url(#map-narrow)" } as CSSProperties}>
      <svg width="0" height="0" className="absolute" aria-hidden>
        <clipPath id="map-wide" clipPathUnits="objectBoundingBox"><path d={WIDE} /></clipPath>
        <clipPath id="map-narrow" clipPathUnits="objectBoundingBox"><path d={NARROW} /></clipPath>
      </svg>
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
