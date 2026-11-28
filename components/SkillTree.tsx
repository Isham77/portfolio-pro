"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";

type Branch = { y: number; learning?: boolean };

/**
 * The skills as a tree: curved branches fan out from a glowing dot to each group's label, with the
 * group's skills beside it. The branches are measured from the labels after layout, so they stay
 * connected however the rows wrap (phones included).
 */
export default function SkillTree() {
  const groups = site.skillTree;
  const ref = useRef<HTMLDivElement>(null);
  const [fan, setFan] = useState<{ w: number; h: number; rootY: number; branches: Branch[] } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const fanBox = el.querySelector(".ktree-fan")?.getBoundingClientRect();
      if (!fanBox) return;
      const labels = Array.from(el.querySelectorAll<HTMLElement>(".ktree-row h3"));
      const branches = labels.map((l, i) => {
        const b = l.getBoundingClientRect();
        return { y: b.top + b.height / 2 - fanBox.top, learning: groups[i]?.learning };
      });
      if (!branches.length) return;
      const rootY = (branches[0].y + branches[branches.length - 1].y) / 2;
      setFan({ w: fanBox.width, h: fanBox.height, rootY, branches });
    };
    measure();
    // Re-measure when the tree's size changes, the window resizes, or the web fonts finish loading.
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [groups]);

  return (
    <div className="ktree" ref={ref} data-reveal>
      <div className="ktree-fan" aria-hidden="true">
        {fan && (
          <>
            <svg width={fan.w} height={fan.h} viewBox={`0 0 ${fan.w} ${fan.h}`}>
              {fan.branches.map((b, i) => {
                const x0 = 7;
                const x1 = fan.w;
                const mid = x0 + (x1 - x0) * 0.55;
                return (
                  <path
                    key={i}
                    className={b.learning ? "is-learning" : undefined}
                    d={`M${x0} ${fan.rootY} C ${mid} ${fan.rootY}, ${mid} ${b.y}, ${x1} ${b.y}`}
                  />
                );
              })}
            </svg>
            <span className="ktree-root" style={{ top: fan.rootY }} />
          </>
        )}
      </div>

      <ul className="ktree-rows">
        {groups.map((g) => (
          <li key={g.group} className={`ktree-row${g.core ? " is-core" : ""}${g.learning ? " is-learning" : ""}`}>
            <h3>{g.group}</h3>
            <ul>
              {g.items.map((s) => (
                <li key={s.name}>
                  {s.logo && <img src={`/logos/${s.logo}.svg`} alt="" width={16} height={16} loading="lazy" />}
                  {s.name}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
