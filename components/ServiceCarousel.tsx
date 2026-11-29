"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";

const TURN_EVERY = 4500; // ms each card stays at the front
/** The card colours: "bronze", "crimson" or "ocean" (see .tone-* in globals.css). */
const TONE = "ocean";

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

/** The little drawing at the top of each card: a code window, a web page, or a payment card. */
function Cover({ kind }: { kind?: string }) {
  if (kind === "web")
    return (
      <div className="cv-web">
        <div className="cv-web-bar">
          <i />
          <i />
          <i />
        </div>
        <div className="cv-web-nav" />
        <div className="cv-web-hero" />
        <div className="cv-web-row">
          <i />
          <i />
          <i />
        </div>
      </div>
    );
  if (kind === "pay")
    return (
      <div className="cv-pay">
        <span className="cv-pay-ok">PAID ✓</span>
        FINTECH
        <div className="cv-pay-chip" />
        <div className="cv-pay-num">4821 •••• 2207</div>
      </div>
    );
  return (
    <div className="cv-code">
      <div className="cv-code-dots">
        <i />
        <i />
        <i />
      </div>
      <span className="cv-a">@RestController</span>
      <br />
      <span className="cv-k">public class</span> PaymentApi {"{"}
      <br />
      &nbsp;&nbsp;<span className="cv-a">@PostMapping</span>(<span className="cv-s">&quot;/pay&quot;</span>)
      <br />
      &nbsp;&nbsp;<span className="cv-k">public</span> Receipt pay(...)
    </div>
  );
}

/** Where a card sits, from how far it is from the front one. */
function position(offset: number, n: number) {
  if (offset === 0) return "front";
  return offset === 1 ? "next" : offset === n - 1 ? "prev" : "hidden";
}

/**
 * "What I do" as a coverflow of frosted bronze-glass cards on a dark copper panel. The current card faces
 * you with a soft glow; the next and previous ones turn away in 3D on either side, and the next one wears a
 * "Next" chip. Each card has a small drawing at the top. It turns on its own every few seconds; hovering or
 * keyboard focus pauses it; arrows on the sides, the dots and clicking a side card change it too.
 * No auto-turn with reduced motion.
 */
export default function ServiceCarousel() {
  const cards = site.services;
  const n = cards.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const calm = useRef(false);

  useEffect(() => {
    calm.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  // Turns on its own; any change restarts the wait, so a click gets a full beat before the next turn.
  useEffect(() => {
    if (paused || calm.current) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % n), TURN_EVERY);
    return () => window.clearTimeout(t);
  }, [paused, active, n]);

  // The stage is as tall as the tallest card, so wrapped text never runs out of it.
  const stage = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => {
      const tallest = Math.max(...Array.from(el.querySelectorAll<HTMLElement>(".svc-card"), (c) => c.offsetHeight));
      if (tallest > 0) setHeight(tallest + 20);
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

  const step = (d: number) => setActive((a) => (a + d + n) % n);

  return (
    <div
      className={`svc tone-${TONE}`}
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
        {cards.map((c, i) => {
          const pos = position((i - active + n) % n, n);
          const front = pos === "front";
          return (
            <article
              key={c.title}
              className={`svc-card is-${pos}`}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}`}
              aria-hidden={!front}
              onClick={front ? undefined : () => setActive(i)}
            >
              <div className="svc-cover" aria-hidden="true">
                <Cover kind={c.cover} />
                {pos === "next" && <span className="svc-next-chip">Next →</span>}
              </div>
              <div className="svc-body">
                <h3>{c.title}</h3>
                <p>{c.text}</p>
                <ul className="tags">
                  {c.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}

        <button type="button" className="icon-btn svc-arrow svc-prev" aria-label="Previous" onClick={() => step(-1)}>
          <Chevron d="m15 6-6 6 6 6" />
        </button>
        <button type="button" className="icon-btn svc-arrow svc-next" aria-label="Next" onClick={() => step(1)}>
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
              onClick={() => setActive(i)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
