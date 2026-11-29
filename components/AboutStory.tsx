import type { CSSProperties } from "react";
import { site } from "@/content/site";
import T from "./T";

/** Initials for the badge, e.g. "Ismail Ihthisham" → "II". */
const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

/**
 * "A bit about me": an ID badge hanging on a lanyard (role, location, degree) beside the intro, the story
 * told as a short line of commits from 2023 to now, and the focus / learning tags. On phones the badge
 * hangs on top and the commits run down a vertical line.
 */
export default function AboutStory() {
  const last = site.story.length - 1;

  return (
    <div className="about-story">
      <div className="badge-hang" data-reveal>
        <div className="id-badge">
          <div className="id-badge-top" />
          <div className="id-badge-ini" aria-hidden="true">
            {initials(site.name)}
          </div>
          <h3>{site.name}</h3>
          <p className="id-badge-role">{site.role}</p>
          <dl>
            {site.facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
          <div className="id-badge-code" aria-hidden="true" />
        </div>
      </div>

      <div data-reveal>
        {site.about.map((p) => (
          <p key={p} className="about-lead">
            <T>{p}</T>
          </p>
        ))}

        <ol className="commits" aria-label="My story so far" style={{ "--n": site.story.length } as CSSProperties}>
          {site.story.map((c, i) => (
            <li key={c.hash} className={i === last ? "commit is-head" : "commit"}>
              <span className="commit-hash">{c.hash}</span>
              <span className="commit-when">{c.when}</span>
              <p>
                <span className="commit-type">{c.type}:</span>
                {c.text}
              </p>
            </li>
          ))}
        </ol>

        <div className="about-tags">
          <div>
            <h3>Focused on</h3>
            {/* A ✓ checklist: what I already work on. */}
            <ul className="about-check">
              {site.focus.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Currently learning</h3>
            {/* Green pills with a live dot: still in progress. */}
            <ul className="about-wip">
              {site.learning.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
