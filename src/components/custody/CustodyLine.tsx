"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  CLOSE,
  CONTACT,
  HERO,
  LINES,
  LINE_ORDER,
  STOPS,
  type CardStop,
  type LineId,
  type ResultsStop,
  type Stop,
} from "@/data/line";
import { createEngine, type Engine } from "./engine";
import "./custody.css";

type Mode = "everything" | LineId;
type Side = "L" | "R";
type Weight = "thick" | "thin";

interface Entry {
  key: string;
  /** L hangs above the ribbon, R below it. Alternates by position. */
  side: Side;
  weight: Weight;
  line: LineId;
  kind: "head" | "card" | "results" | "stamp" | "more" | "end";
  label: string;
  stop?: Stop;
}

/**
 * The URL hash carries the chosen section (#work, #research, #personal, or #all
 * for everything) so a section can be shared. With no hash a visitor arrives on
 * Work experience. Returns null for hashes that are not about the section
 * (#draw, #main-content), which must leave the current choice alone.
 */
function modeFromHash(): Mode | null {
  const hash = window.location.hash.slice(1);
  if (!hash) return "work";
  const tokens = hash.split(",");
  const found = LINE_ORDER.find((l) => tokens.includes(l));
  if (found) return found;
  return tokens.includes("all") ? "everything" : null;
}

function labelFor(stop: Stop): string {
  switch (stop.kind) {
    case "head":
      return "Introduction";
    case "stamp":
      return stop.text;
    default:
      return stop.title;
  }
}

function buildEntries(mode: Mode): Entry[] {
  const chosen = STOPS.filter((s) => mode === "everything" || s.line === mode);
  const entries: Entry[] = chosen.map((stop, i) => ({
    key: stop.kind === "card" ? stop.id : `${stop.kind}-${stop.line}-${i}`,
    side: i % 2 ? "R" : "L",
    weight: LINES[stop.line].weight,
    line: stop.line,
    kind: stop.kind,
    label: labelFor(stop),
    stop,
  }));
  const last = entries[entries.length - 1];
  if (mode !== "everything") {
    entries.push({
      key: "more",
      side: entries.length % 2 ? "R" : "L",
      weight: last.weight,
      line: last.line,
      kind: "more",
      label: "Read another section",
    });
  }
  entries.push({
    key: "end",
    side: entries.length % 2 ? "R" : "L",
    weight: last.weight,
    line: last.line,
    kind: "end",
    label: "Get in touch",
  });
  return entries;
}

function Arrow() {
  return (
    <svg className="cl-arrow" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path d="M3 9 9 3M4.5 3H9v4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
    </svg>
  );
}

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <Arrow />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function Card({ stop }: { stop: CardStop }) {
  const maintained = stop.variant === "maintained";
  return (
    <div className={`cl-card cl-item${maintained ? " is-maintained" : ""}`} data-card>
      <h3>{stop.title}</h3>
      {(stop.role || stop.when) && (
        <p className="cl-meta">
          {stop.role && <b>{stop.role}</b>}
          {stop.role && stop.when && " · "}
          {stop.when}
        </p>
      )}
      {stop.tag && <p className="cl-tag">{stop.tag}</p>}
      <div className="cl-detail">
        <div className="cl-detail-in">
          {stop.body && <p className="cl-body">{stop.body}</p>}
          <p className="cl-check">
            {stop.check.href ? (
              <ExternalLink href={stop.check.href}>{stop.check.label}</ExternalLink>
            ) : (
              <span>{stop.check.label}</span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

function Results({ stop }: { stop: ResultsStop }) {
  return (
    <div className="cl-card cl-results cl-item" data-card>
      <h3>{stop.title}</h3>
      <div className="cl-detail">
        <div className="cl-detail-in">
          <ul className="cl-rows">
            {stop.rows.map((row) => (
              <li key={row.figure}>
                <b>{row.figure}</b>
                <span>{row.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function StopBody({
  entry,
  mode,
  onChoose,
}: {
  entry: Entry;
  mode: Mode;
  /** `toStart`: also scroll back to the beginning, where the name and the choices are. */
  onChoose: (m: Mode, toStart?: boolean) => void;
}) {
  const { stop } = entry;
  if (entry.kind === "more") {
    return (
      <div className="cl-more cl-item" data-card>
        <h2>Read another section</h2>
        <div className="cl-row">
          {LINE_ORDER.filter((l) => l !== mode).map((l) => (
            <button key={l} type="button" className="cl-btn" onClick={() => onChoose(l, true)}>
              {LINES[l].name}
            </button>
          ))}
          <button type="button" className="cl-btn is-quiet" onClick={() => onChoose("everything", true)}>
            Show everything
          </button>
        </div>
      </div>
    );
  }
  if (entry.kind === "end") {
    return (
      <div className="cl-close cl-item" data-card>
        <h2>{CLOSE.title}</h2>
        <p>{CLOSE.body}</p>
        <div className="cl-cta">
          <a className="cl-btn" href={CONTACT.email}>
            Email me
          </a>
          <a className="cl-btn is-quiet" href={CONTACT.resume}>
            Résumé (PDF)
          </a>
          <a className="cl-btn is-quiet" href={CONTACT.github} target="_blank" rel="noopener noreferrer">
            GitHub
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a className="cl-btn is-quiet" href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
    );
  }
  if (!stop) return null;
  if (stop.kind === "head") {
    return (
      <div className="cl-head cl-item" data-card>
        <hr className="cl-rule" />
        <h2 tabIndex={-1}>{stop.title}</h2>
        <p>{stop.body}</p>
      </div>
    );
  }
  if (stop.kind === "stamp") {
    return (
      <div className="cl-stamp cl-item" data-card>
        {stop.text}
      </div>
    );
  }
  if (stop.kind === "results") return <Results stop={stop} />;
  return <Card stop={stop} />;
}

export function CustodyLine() {
  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const engineRef = useRef<Engine | null>(null);
  // The server renders every section, so a visitor without JavaScript (or a
  // crawler) gets all of the content. Once running, the page opens on the section
  // the URL names, or on Work experience (see modeFromHash).
  const [mode, setMode] = useState<Mode>("everything");
  // True once that choice has been applied. The engine waits for it, so the first
  // track it draws is the chosen section and not the whole record.
  const [modeReady, setModeReady] = useState(false);
  const toStartAfter = useRef(false);
  const [announce, setAnnounce] = useState("");
  // The chooser does nothing until this component has hydrated, so it stays
  // disabled (not focusable, not clickable) until then. false on the server and
  // during hydration, true afterwards.
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const entries = useMemo(() => buildEntries(mode), [mode]);

  useEffect(() => {
    const read = (first: boolean) => {
      const next = modeFromHash() ?? (first ? "work" : null);
      if (next) setMode(next);
      if (first) setModeReady(true);
    };
    read(true);
    const onHash = () => read(false);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Start the engine once fonts have settled, so the line is measured on final layout.
  useEffect(() => {
    if (!modeReady) return;
    let cancelled = false;
    const start = () => {
      if (cancelled || !stageRef.current || !svgRef.current) return;
      engineRef.current = createEngine(stageRef.current, svgRef.current);
    };
    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(start);
    return () => {
      cancelled = true;
      engineRef.current?.destroy();
      engineRef.current = null;
    };
  }, [modeReady]);

  // Re-measure after the stop list changes. Choosing a section from the choices
  // does not move the page or the keyboard focus: the chosen section is already
  // the first thing on the track, beside the choices, and the status line
  // announces the change. Choosing one from the end of the track ("Read another
  // section") scrolls back to the beginning, where the name and the choices are.
  useLayoutEffect(() => {
    engineRef.current?.refresh();
    if (!toStartAfter.current) return;
    toStartAfter.current = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }, [mode]);

  function choose(next: Mode, toStart = false) {
    if (next === mode) return;
    toStartAfter.current = toStart;
    setMode(next);
    setAnnounce(next === "everything" ? "Showing everything" : `Showing ${LINES[next].name}`);
    try {
      const keep = window.location.hash.includes("draw") ? ",draw" : "";
      const hash = `#${next === "everything" ? "all" : next}${keep}`;
      window.history.replaceState(null, "", window.location.pathname + window.location.search + hash);
    } catch {
      /* the URL is a convenience, not required */
    }
  }

  return (
    // data-layout is set on this element before hydration by the script in app/page.tsx.
    <div className="cl" ref={stageRef} data-engine="idle" data-mode={mode} suppressHydrationWarning>
      <div className="cl-pin">
        <div className="cl-view">
          <div className="cl-track">
            <svg className="cl-ribbon" ref={svgRef} aria-hidden="true" focusable="false" />
            <i className="cl-axis" aria-hidden="true" />

            <section className="cl-first">
              <div className="cl-hero">
                <h1>{HERO.name}</h1>
                <p className="cl-strap">{HERO.strap}</p>
                <p className="cl-links">
                  <a href={CONTACT.email}>Email me</a>
                  <a href={CONTACT.resume}>Résumé (PDF)</a>
                </p>
              </div>

              <div className="cl-tiles" role="group" aria-label="Choose a section">
                {LINE_ORDER.map((id) => {
                  const line = LINES[id];
                  const selected = mode === id;
                  const off = mode !== "everything" && !selected;
                  return (
                    <button
                      key={id}
                      type="button"
                      className={`cl-tile${line.weight === "thin" ? " is-thin" : ""}${off ? " is-off" : ""}${selected ? " is-sel" : ""}`}
                      data-tile={id}
                      data-weight={line.weight}
                      disabled={!ready}
                      aria-pressed={selected}
                      aria-labelledby={`tile-${id}-name`}
                      aria-describedby={`tile-${id}-text`}
                      title={selected ? "Show everything" : undefined}
                      onClick={() => choose(selected ? "everything" : id)}
                    >
                      <span className="cl-tile-head">
                        <span className="cl-tile-name" id={`tile-${id}-name`}>
                          {line.name}
                        </span>
                        {selected ? (
                          <svg className="cl-x" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                            <path
                              d="M1.5 1.5l9 9M10.5 1.5l-9 9"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                            />
                          </svg>
                        ) : (
                          <svg className="cl-tile-arrow" viewBox="0 0 20 12" aria-hidden="true" focusable="false">
                            <path
                              d="M1 6h17M13 1.5 18 6l-5 4.5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </span>
                      <span className="cl-tile-blurb" aria-hidden="true">
                        {line.blurb}
                      </span>
                      <span className="sr-only" id={`tile-${id}-text`}>
                        {line.tile} {line.legend}.{selected ? " Press to show everything." : ""}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <ol className="cl-stops">
              {entries.map((entry) => {
                const card = entry.stop?.kind === "card" ? entry.stop : undefined;
                return (
                  <li
                    key={entry.key}
                    className="cl-stop"
                    data-stop
                    data-kind={entry.kind}
                    data-line={entry.line}
                    data-line-name={LINES[entry.line].name}
                    data-weight={entry.weight}
                    data-side={entry.side}
                    data-variant={card?.variant}
                    data-child={card?.child ? "1" : undefined}
                    data-label={entry.label}
                  >
                    <StopBody entry={entry} mode={mode} onChoose={choose} />
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>

      <aside
        className="cl-rail"
        data-rail
        data-hidden="true"
        data-idle-section="Choose a section"
        data-idle-stop="Keep scrolling"
        aria-hidden="true"
      >
        <i className="cl-bar" />
        <b data-rail-line>Choose a section</b>
        <span className="cl-rail-stop" data-rail-stop>
          Keep scrolling
        </span>
      </aside>

      <p className="sr-only" role="status" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}
