"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { site } from "@/content/site";
import Icon, { IconName } from "./Icons";

const TURN_EVERY = 4500; // ms each card stays at the front

const Chevron = ({ d }: { d: string }) => (
  <svg
    className="icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);

/**
 * "What I do" as frosted-glass cards on a turning 3D ring. The card coming up next wears an amber
 * "Next →" chip, and a "01 / 03" counter with dots sits underneath, so it's clear there are more.
 * Each card counter-turns as the ring turns, so it always faces the viewer. It turns on its own;
 * hovering or keyboard focus pauses it; arrows on the sides, the dots and clicking a back card turn it
 * too. No auto-turn with reduced motion.
 */
export default function ServiceCarousel() {
  const cards = site.services;
  const n = cards.length;
  const slot = 360 / n;
  // Steps only ever add up, so the ring keeps turning the same way instead of spinning back.
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const calm = useRef(false);
  const active = ((step % n) + n) % n;
  const next = (active + 1) % n;
  const angle = step * slot;

  useEffect(() => {
    calm.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  // Turns on its own; any change restarts the wait, so a click gets a full beat before the next turn.
  useEffect(() => {
    if (paused || calm.current) return;
    const t = window.setTimeout(() => setStep((s) => s + 1), TURN_EVERY);
    return () => window.clearTimeout(t);
  }, [paused, step]);

  // The stage is as tall as the tallest card, so wrapped text never runs out of it.
  const stage = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => {
      const tallest = Math.max(...Array.from(el.querySelectorAll<HTMLElement>(".svc-card"), (c) => c.offsetHeight));
      if (tallest > 0) setHeight(tallest + 30);
    };
    measure();
    const ro = new ResizeObserver(measure);
    el.querySelectorAll(".svc-card").forEach((c) => ro.observe(c));
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  // Turn the shortest way to card i.
  const goTo = (i: number) =>
    setStep((s) => {
      let d = (i - (((s % n) + n) % n) + n) % n;
      if (d > n / 2) d -= n;
      return s + d;
    });

  return (
    <div
      className="svc"
      role="region"
      aria-roledescription="carousel"
      aria-label="What I do"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      // Only keyboard focus pauses it; a mouse click on an arrow or dot doesn't keep it stopped.
      onFocus={(e) => e.target.matches(":focus-visible") && setPaused(true)}
      onBlur={() => setPaused(false)}
      data-reveal
    >
      <div className="svc-stage" ref={stage} style={height ? { height } : undefined}>
        {/* Soft coloured light behind the glass. */}
        <span className="svc-orb svc-orb-warm" aria-hidden="true" />
        <span className="svc-orb svc-orb-cool svc-orb-l" aria-hidden="true" />
        <span className="svc-orb svc-orb-cool svc-orb-r" aria-hidden="true" />

        <div className="svc-ring" style={{ transform: `translateZ(calc(var(--r) * -1)) rotateY(${-angle}deg)` }}>
          {cards.map((c, i) => {
            const front = i === active;
            return (
              <div key={c.title} className="svc-slot" style={{ "--slot": `${i * slot}deg` } as CSSProperties}>
                <article
                  className={`card service svc-card${front ? " is-front" : ""}`}
                  style={{ transform: `rotateY(${angle - i * slot}deg)` }}
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${n}`}
                  aria-hidden={!front}
                  onClick={front ? undefined : () => goTo(i)}
                >
                  {i === next && (
                    <span className="svc-next-chip" aria-hidden="true">
                      Next →
                    </span>
                  )}
                  <span className="service-icon">
                    <Icon name={c.icon as IconName} />
                  </span>
                  <h3>{c.title}</h3>
                  <p>{c.text}</p>
                  <ul className="tags">
                    {c.tags.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </article>
              </div>
            );
          })}
        </div>

        <button type="button" className="icon-btn svc-arrow svc-prev" aria-label="Previous" onClick={() => setStep((s) => s - 1)}>
          <Chevron d="m15 6-6 6 6 6" />
        </button>
        <button type="button" className="icon-btn svc-arrow svc-next" aria-label="Next" onClick={() => setStep((s) => s + 1)}>
          <Chevron d="m9 6 6 6-6 6" />
        </button>
      </div>

      {/* Which card this is, and dots to jump to any of them. */}
      <div className="svc-foot">
        <span className="svc-count">
          <b>{String(active + 1).padStart(2, "0")}</b> / {String(n).padStart(2, "0")}
        </span>
        <div className="svc-dots">
          {cards.map((c, i) => (
            <button
              key={c.title}
              type="button"
              aria-label={`Show ${c.title}`}
              aria-current={i === active}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
