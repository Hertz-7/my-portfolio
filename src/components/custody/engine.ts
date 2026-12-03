/**
 * Ribbon engine for the home page: one line that runs left to right.
 *
 * The page is ordinary HTML. When the viewport is big enough and the visitor
 * has not asked for reduced motion, this module switches the page to its
 * horizontal layout: it pins the stage to the viewport, places every stop along
 * a track, draws one SVG ribbon through them, and turns vertical scrolling into
 * sideways travel along that track. Every frame is a pure function of scrollY,
 * so scrolling back un-draws the line exactly.
 *
 * Otherwise (no JavaScript, reduced motion, a short or tiny viewport) it sets
 * data-layout="v" and does nothing else: the CSS lays the same content out as a
 * plain vertical list.
 *
 * Markers it reads from the DOM:
 *   .cl-pin .cl-view .cl-track   the scroll runway, the pinned window, the track
 *   .cl-axis                     zero-size marker whose top is the ribbon's y
 *   [data-tile]                  chooser tiles (data-tile = section id, data-weight)
 *   [data-stop]                  one per stop: data-kind, data-line, data-weight,
 *                                data-side (L = above the ribbon, R = below),
 *                                data-variant, data-label, data-line-name
 *   [data-card]                  inside a stop: the box that hangs from the ribbon
 *   [data-rail]                  the fixed progress strip; idle wording comes from
 *                                data-idle-section and data-idle-stop
 */

const NS = "http://www.w3.org/2000/svg";
const SILK = "#D42B43";
const SILK_HI = "#F0677A";
const INK = "#0E1420";
const DIM = "#A9B0BE";
const BONE = "#EAE2CE";

/** Distance from a card's left edge to the pole that joins it to the ribbon. */
const POLE = 26;
/** Same-side cards never get closer than this. */
const SAME_SIDE_GAP = 72;
/** Vertical scroll needed per pixel of sideways travel. More is slower. */
const SPEED = 1.25;
/** The ribbon is drawn up to this share of the viewport width. */
const HEAD_SHARE = 0.86;
const INTRO_MS = 1500;
/*
 * The constant pulse: bright dashes flow along the whole drawn ribbon, forever.
 * One dash every AMB_PERIOD px, each AMB_DASH px long, moving at AMB_SPEED px a
 * second. Every stretch of ribbon starts its pattern where the one before it
 * ended and all of them keep one clock, so the dashes run on unbroken.
 */
const AMB_PERIOD = 520;
const AMB_DASH = 84;
const AMB_SPEED = 170;
const AMB_MS = Math.round((AMB_PERIOD / AMB_SPEED) * 1000);
/** Below this the page stays a vertical list. */
const MIN_W = 340;
const MIN_H = 700;
/** The card whose middle is nearest this share of the window width is the one being read. */
const READ_AT = 0.45;
/*
 * The chooser is a small route map: a trunk drops from the ribbon and each row
 * is a station on its own branch. These numbers tie the drawn branches to the
 * ring that custody.css draws at the left of each row's name
 * (.cl-tile-head::before), so change them together.
 */
/** The station ring's centre, measured from the left edge of the row's name. */
const RING_DX = -24;
/** The ring's outer radius (a 16px box). */
const RING_R = 8;
/** The trunk runs this far left of the ring's centre. */
const TRUNK_DX = -34;

type Kind = "head" | "card" | "results" | "stamp" | "more" | "end";

interface StopInfo {
  li: HTMLElement;
  card: HTMLElement;
  kind: Kind;
  line: string;
  lineName: string;
  label: string;
  thick: boolean;
  maintained: boolean;
  above: boolean;
  left: number;
  cardW: number;
  nx: number;
  ny: number;
  /** The node drawn on the ribbon for this stop (none for the stamp). */
  nodeEl: SVGCircleElement | null;
  /** The bright dash that runs down this stop's pole from the ribbon to the card. */
  flowEl: SVGPathElement | null;
}

interface Seg {
  els: SVGPathElement[];
  length: number;
  x0: number;
  x1: number;
  /** The constant pulse on this stretch of ribbon: a pattern of bright dashes flowing forward. */
  amb: SVGPathElement;
  /** Whether that pulse is running (only stretches near the window are). */
  live: boolean;
}

interface Reveal {
  x: number;
  els: Element[];
}

export interface Engine {
  refresh(): void;
  destroy(): void;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function svgEl<K extends keyof SVGElementTagNameMap>(
  name: K,
  attrs: Record<string, string | number>,
): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, name);
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  return e;
}

/** A sideways S: leaves and arrives level, so the ribbon reads as a calm wave. */
function wave(x0: number, y0: number, x1: number, y1: number) {
  const k = 0.5 * (x1 - x0);
  return `M${x0} ${y0} C${x0 + k} ${y0} ${x1 - k} ${y1} ${x1} ${y1}`;
}

export function createEngine(stage: HTMLElement, svg: SVGSVGElement): Engine {
  const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pin = stage.querySelector<HTMLElement>(".cl-pin");
  const view = stage.querySelector<HTMLElement>(".cl-view");
  const track = stage.querySelector<HTMLElement>(".cl-track");
  const axis = stage.querySelector<HTMLElement>(".cl-axis");
  const rail = stage.querySelector<HTMLElement>("[data-rail]");
  const railLine = rail?.querySelector<HTMLElement>("[data-rail-line]") ?? null;
  const railStop = rail?.querySelector<HTMLElement>("[data-rail-stop]") ?? null;

  /*
   * The window's "small" height: what is left with a phone's address bar showing.
   * A phone's bar slides away as you scroll, which changes window.innerHeight (and
   * fires resize) without the page's real size changing. The small height does not
   * move, so the layout decision and the rebuild-on-resize rule use it instead.
   * An invisible element 100svh tall is how CSS lets a script read it.
   */
  const probe = document.createElement("i");
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText =
    "position:fixed;left:0;top:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none";
  stage.append(probe);
  const stableHeight = () => probe.offsetHeight || window.innerHeight;
  let seenW = window.innerWidth;
  let seenH = stableHeight();

  let horizontal = false;
  let W = 0;
  let H = 0;
  let trackW = 0;
  let maxX = 0;
  let pinTop = 0;
  let stops: StopInfo[] = [];
  let segs: Seg[] = [];
  let reveals: Reveal[] = [];
  let nib: SVGCircleElement | null = null;
  /** Clips the constant pulse to the part of the ribbon that has been drawn. */
  let reachClip: SVGRectElement | null = null;
  let drawAll = false;
  let introStart = 0;
  let firstRun = true;
  let currentX = 0;
  /** Index into stops of the card being read, or -1. */
  let reading = -1;
  let raf = 0;
  let refreshRaf = 0;
  let destroyed = false;
  /** The bright dash that runs down each chooser branch, by row id. */
  let flowEls: Record<string, SVGPathElement> = {};
  /** The bright dash that runs along the first stretch of the main ribbon. */
  let ribbonFlow: SVGPathElement | null = null;
  /** How long that dash takes, in ms, so a follow-up pulse can start as it arrives. */
  let ribbonFlowMs = 0;
  /** The chooser row or card under the pointer, so a pulse plays once per visit. */
  let litRow: HTMLElement | null = null;
  let litCard: HTMLElement | null = null;
  let lastMode = stage.dataset.mode ?? "everything";
  /** True while refresh() rebuilds the page, so a rebuild does not pulse by itself. */
  let quiet = false;

  /** Runs one bright dash along a drawn path (restarting it if it is mid-run). */
  function pulse(el: Element | null | undefined, delayMs = 0) {
    if (!el || reducedMq.matches) return;
    const e = el as SVGElement;
    e.classList.remove("go");
    e.style.animationDelay = delayMs ? `${delayMs}ms` : "";
    void e.getBoundingClientRect(); // restart the animation
    e.classList.add("go");
  }

  /** Runs one bright dash down a chooser branch, from the ribbon to its station. */
  function playFlow(id: string) {
    pulse(flowEls[id]);
  }

  function clearReading() {
    for (const c of stage.querySelectorAll(".cl-card.is-current")) c.classList.remove("is-current");
    reading = -1;
  }

  function vertical() {
    horizontal = false;
    clearReading();
    stage.dataset.layout = "v";
    stage.style.removeProperty("--cl-w");
    if (pin) pin.style.height = "";
    if (track) {
      track.style.width = "";
      track.style.transform = "";
    }
    for (const li of stage.querySelectorAll<HTMLElement>("[data-stop]")) li.style.left = "";
    svg.replaceChildren();
    segs = [];
    reveals = [];
    stops = [];
    nib = null;
    reachClip = null;
    flowEls = {};
    ribbonFlow = null;
    if (rail) rail.dataset.hidden = "true";
  }

  /** Layout position relative to the track. Walks offsetParent, so reveal transforms never skew it. */
  function rel(el: HTMLElement) {
    let l = 0;
    let t = 0;
    let e: HTMLElement | null = el;
    while (e && e !== track) {
      l += e.offsetLeft;
      t += e.offsetTop;
      e = e.offsetParent as HTMLElement | null;
    }
    return { l, t, w: el.offsetWidth, h: el.offsetHeight };
  }

  function refresh() {
    if (destroyed) return;
    const want = !reducedMq.matches && window.innerWidth >= MIN_W && stableHeight() >= MIN_H;
    if (!want || !pin || !view || !track || !axis) {
      vertical();
      return;
    }

    horizontal = true;
    stage.dataset.layout = "h";
    drawAll = /(^|[#,])draw(,|$)/.test(location.hash);
    W = view.clientWidth;
    H = track.offsetHeight; // the laid-out box (small viewport height), not the taller view around it
    stage.style.setProperty("--cl-w", `${W}px`);
    pinTop = pin.getBoundingClientRect().top + window.scrollY;
    const lineY = axis.offsetTop;
    const narrow = W < 700;
    const amp = narrow ? 12 : 20;
    const wThick = narrow ? 9 : 13;
    const wThin = narrow ? 3 : 4;
    const mode = stage.dataset.mode ?? "everything";
    const dimmed = (line: string) => mode !== "everything" && mode !== line;
    const minStep = Math.round(clamp(W * 0.19, 190, 290));

    /* ---------- place the stops along the track ---------- */
    const items = [...stage.querySelectorAll<HTMLElement>("[data-stop]")];
    const cards = items.map((li) => li.querySelector<HTMLElement>("[data-card]") ?? li);
    const widths = cards.map((c) => c.offsetWidth); // read everything before writing anything
    const sideEnd = { up: -1e9, down: -1e9 };
    // The record starts just right of the opening text, so the first screen is
    // not half empty and shows that the line goes on. On a window too narrow for
    // that, it starts off screen.
    let textRight = 0;
    for (const el of stage.querySelectorAll<HTMLElement>(".cl-hero > *, .cl-tiles")) {
      const r = rel(el);
      textRight = Math.max(textRight, r.l + r.w);
    }
    const peekAt = Math.max(W * 0.58, textRight + 96);
    const startLeft = peekAt <= W - 260 ? Math.round(peekAt) : W + 24;
    let prevLeft = startLeft - minStep;
    stops = items.map((li, i) => {
      const card = cards[i];
      const kind = (li.dataset.kind ?? "card") as Kind;
      const above = li.dataset.side !== "R";
      const cardW = widths[i];
      let left: number;
      if (kind === "stamp") {
        left = prevLeft + minStep;
      } else {
        left = Math.max(prevLeft + minStep, (above ? sideEnd.up : sideEnd.down) + SAME_SIDE_GAP);
        if (above) sideEnd.up = left + cardW;
        else sideEnd.down = left + cardW;
      }
      li.style.left = `${left}px`;
      prevLeft = left;
      return {
        li,
        card,
        kind,
        line: li.dataset.line ?? "",
        lineName: li.dataset.lineName ?? "",
        label: li.dataset.label ?? "",
        thick: li.dataset.weight === "thick",
        maintained: li.dataset.variant === "maintained",
        above,
        left,
        cardW,
        nx: kind === "stamp" ? left : left + POLE,
        ny: kind === "stamp" ? lineY : lineY + (above ? -amp : amp),
        nodeEl: null,
        flowEl: null,
      };
    });
    clearReading();

    const last = stops[stops.length - 1];
    trackW = Math.max(W, Math.round(last ? last.left + last.cardW + W * 0.06 : W));
    // On a wide window the closing cards fit on screen with the last project still
    // left of the reading line. Add enough room at the end for it to reach the line,
    // or it would never open.
    const lastRead = [...stops].reverse().find((s) => s.kind === "card" || s.kind === "results");
    if (lastRead) trackW = Math.max(trackW, Math.round(lastRead.left + lastRead.cardW / 2 + W * (1 - READ_AT)));
    maxX = trackW - W;
    track.style.width = `${trackW}px`;
    pin.style.height = `${Math.round(maxX * SPEED + view.clientHeight)}px`;

    svg.setAttribute("width", String(trackW));
    svg.setAttribute("height", String(H));
    svg.setAttribute("viewBox", `0 0 ${trackW} ${H}`);
    svg.replaceChildren();
    segs = [];
    reveals = [];

    const gGhost = svgEl("g", {});
    const gSegs = svgEl("g", {});
    const gStubs = svgEl("g", {});
    const gFlow = svgEl("g", {});
    const gNodes = svgEl("g", {});
    // The constant pulse is clipped to the drawn part of the ribbon: update() sets the clip's width.
    const gAmb = svgEl("g", { "clip-path": "url(#cl-reach)" });
    const defs = svgEl("defs", {});
    const clip = svgEl("clipPath", { id: "cl-reach" });
    reachClip = svgEl("rect", { x: -60, y: 0, width: 0, height: H });
    clip.append(reachClip);
    defs.append(clip);
    let ambCum = 0; // how far along the ribbon the next stretch starts
    svg.append(defs, gGhost, gSegs, gAmb, gStubs, gFlow, gNodes);
    flowEls = {};
    ribbonFlow = null;

    /** A bright dash that can be run along `d`. Path length is normalised to 1 unless it is a long run (see custody.css). */
    const flowPath = (d: string, width: number, normalised: boolean) => {
      const f = stroke(d, BONE, width);
      f.setAttribute("class", "cl-flow");
      f.setAttribute("stroke-linecap", "butt");
      if (normalised) f.setAttribute("pathLength", "1");
      gFlow.append(f);
      return f;
    };

    const stroke = (d: string, color: string, width: number, opacity?: number) => {
      const p = svgEl("path", {
        d,
        fill: "none",
        stroke: color,
        "stroke-width": width,
        "stroke-linecap": "round",
      });
      if (opacity !== undefined) p.setAttribute("opacity", String(opacity));
      return p;
    };

    const node = (cx: number, cy: number, r: number, color: string, w: number, dim: boolean) => {
      const c = svgEl("circle", { cx, cy, r, fill: INK, stroke: color, "stroke-width": w, class: "cl-node" });
      if (dim) c.setAttribute("data-dim", "1");
      gNodes.append(c);
      return c;
    };

    const pole = (
      x: number,
      y1: number,
      y2: number,
      color: string,
      width: number,
      dashed: boolean,
      dim: boolean,
    ) => {
      if (Math.abs(y2 - y1) < 2) return null;
      const s = svgEl("line", { x1: x, y1, x2: x, y2, stroke: color, "stroke-width": width, class: "cl-stub" });
      if (dashed) s.setAttribute("stroke-dasharray", "6 5");
      if (dim) s.setAttribute("data-dim", "1");
      gStubs.append(s);
      return s;
    };

    /* ---------- the chooser: a trunk drops from the first stretch of ribbon, one branch per row ---------- */
    const rows = [...stage.querySelectorAll<HTMLElement>("[data-tile]")].map((t) => {
      const head = t.querySelector<HTMLElement>(".cl-tile-head") ?? t;
      const h = rel(head);
      return {
        id: t.dataset.tile ?? "",
        thick: t.dataset.weight === "thick",
        cx: h.l + RING_DX,
        cy: h.t + h.h / 2,
      };
    });
    if (rows.length) {
      const trunkX = rows[0].cx + TRUNK_DX;
      const elbow = narrow ? 10 : 12;
      const forkR = 8;
      // Longest branch first, so where branches share the trunk the shorter, thicker
      // one sits on top. Sections that are not chosen go underneath the chosen one.
      const order = [...rows].reverse().sort((a, b) => Number(dimmed(b.id)) - Number(dimmed(a.id)));
      const branchEls: Element[] = [];
      const flows: Element[] = [];
      for (const r of order) {
        const d = `M${trunkX} ${lineY + forkR} V${r.cy - elbow} A${elbow} ${elbow} 0 0 0 ${trunkX + elbow} ${r.cy} H${r.cx - RING_R}`;
        const branch = stroke(d, r.thick ? SILK : SILK_HI, r.thick ? 5 : 2);
        branch.setAttribute("class", "cl-stub");
        if (dimmed(r.id)) branch.setAttribute("data-dim", "1");
        gStubs.append(branch);
        branchEls.push(branch);

        const flow = flowPath(d, r.thick ? 2.5 : 1.5, true);
        flows.push(flow);
        flowEls[r.id] = flow;
      }
      const fork = node(trunkX, lineY, forkR, SILK, 4, false);
      reveals.push({ x: trunkX, els: [...branchEls, ...flows, fork] });
    }

    /* ---------- the ribbon: a level start, then a wave through every stop ---------- */
    if (stops.length) {
      const first = stops[0];
      const startX = -30;
      const levelEnd = Math.max(W * 0.3, first.nx - 220);
      let px = levelEnd;
      let py = lineY;
      let ghost = `M${startX} ${lineY} L${levelEnd} ${lineY}`;

      const addSeg = (d: string, x0: number, x1: number, thick: boolean) => {
        const els = thick
          ? [stroke(d, SILK, wThick), stroke(d, SILK_HI, narrow ? 1.5 : 2, 0.6)]
          : [stroke(d, SILK_HI, wThin)];
        if (thick) els[1].setAttribute("transform", `translate(0 ${-wThick * 0.2})`);
        const length = els[0].getTotalLength();
        for (const p of els) {
          p.style.strokeDasharray = String(length);
          p.style.strokeDashoffset = String(length);
          gSegs.append(p);
        }

        // The constant pulse: the same curve, dashed, with its pattern phase set to
        // where this stretch sits along the whole ribbon (see AMB_* above).
        const amb = stroke(d, BONE, thick ? 3 : 2);
        amb.setAttribute("class", "cl-ambient");
        amb.setAttribute("stroke-linecap", "butt");
        amb.style.strokeDasharray = `${AMB_DASH} ${AMB_PERIOD - AMB_DASH}`;
        amb.style.setProperty("--o", `${ambCum % AMB_PERIOD}px`);
        amb.style.setProperty("--pd", `${AMB_PERIOD}px`);
        amb.style.animationDuration = `${AMB_MS}ms`;
        gAmb.append(amb);
        ambCum += length;

        segs.push({ els, length, x0, x1, amb, live: false });
      };

      addSeg(`M${startX} ${lineY} L${levelEnd} ${lineY}`, startX, levelEnd, first.thick);

      for (const s of stops) {
        const d = wave(px, py, s.nx, s.ny);
        ghost += ` ${d}`;
        addSeg(d, px, s.nx, s.thick);

        const revealEls: Element[] = [s.li];
        if (s.kind !== "stamp") {
          const big = s.kind === "head" || s.kind === "end";
          const cardTop = s.card.offsetTop;
          const cardBottom = cardTop + s.card.offsetHeight;
          const rad = big ? 10 : s.thick ? 8 : 6;
          const color = s.thick || s.maintained || big ? SILK : SILK_HI;
          const poleFrom = s.above ? s.ny - rad : s.ny + rad;
          const poleTo = s.above ? cardBottom : cardTop;
          const stub = pole(s.nx, poleFrom, poleTo, color, s.thick ? 5 : 2, s.maintained, false);
          if (stub) {
            revealEls.push(stub);
            s.flowEl = flowPath(`M${s.nx} ${poleFrom} V${poleTo}`, s.thick ? 2.5 : 1.5, true);
            revealEls.push(s.flowEl);
          }
          s.nodeEl = node(s.nx, s.ny, rad, color, big ? 4 : s.thick ? 4 : 2.5, false);
          revealEls.push(s.nodeEl);
        }
        reveals.push({ x: s.nx - 40, els: revealEls });
        px = s.nx;
        py = s.ny;
      }

      // A dash that can run along the first stretch of the ribbon, from its start to
      // the first stop. It goes with choosing a section.
      const lead = wave(levelEnd, lineY, first.nx, first.ny);
      ribbonFlow = flowPath(
        `M${startX} ${lineY} L${levelEnd} ${lineY} ${lead.slice(lead.indexOf("C"))}`,
        first.thick ? 3 : 2,
        false,
      );
      ribbonFlow.classList.add("px");
      const flowLen = ribbonFlow.getTotalLength();
      ribbonFlow.style.setProperty("--len", `${flowLen}px`);
      ribbonFlowMs = Math.round(clamp(flowLen * 1.3, 900, 1800));
      ribbonFlow.style.setProperty("--dur", `${ribbonFlowMs}ms`);
      reveals.push({ x: startX, els: [ribbonFlow] });

      gGhost.append(
        svgEl("path", {
          d: ghost,
          fill: "none",
          stroke: DIM,
          "stroke-width": 2,
          "stroke-dasharray": "2 12",
          "stroke-linecap": "round",
          opacity: 0.38,
        }),
      );
    }

    nib = svgEl("circle", { r: narrow ? 5 : 7, fill: BONE, stroke: SILK, "stroke-width": 3, class: "cl-nib" });
    nib.style.display = "none";
    svg.append(nib);

    if (firstRun) {
      firstRun = false;
      if (!drawAll && window.scrollY - pinTop < 40) introStart = performance.now();
    }

    // Choosing a section sends a bright dash down its branch, along the ribbon
    // and down the pole of the first card, one after the other.
    if (mode !== lastMode) {
      lastMode = mode;
      if (mode !== "everything") {
        playFlow(mode);
        pulse(ribbonFlow, 350);
        pulse(stops[0]?.flowEl, 350 + Math.round(ribbonFlowMs * 0.85));
      }
    }

    quiet = true;
    update();
    quiet = false;
  }

  function update() {
    raf = 0;
    if (destroyed || !horizontal) return;
    const sy = window.scrollY;
    const x = clamp((sy - pinTop) / SPEED, 0, maxX);
    currentX = x;
    if (track) track.style.transform = `translate3d(${-x}px,0,0)`;

    let reach = drawAll ? 1e9 : x + W * HEAD_SHARE;
    if (!drawAll && introStart) {
      const t = Math.min(1, (performance.now() - introStart) / INTRO_MS);
      const e = 1 - Math.pow(1 - t, 3);
      reach = Math.min(reach, -30 + e * W);
      if (t >= 1) introStart = 0;
      else schedule();
    }

    if (reachClip) reachClip.setAttribute("width", String(Math.max(0, reach + 60)));

    let active = -1;
    let activeF = 0;
    segs.forEach((s, i) => {
      const f = clamp((reach - s.x0) / (s.x1 - s.x0 || 1), 0, 1);
      const off = String(s.length * (1 - f));
      for (const p of s.els) p.style.strokeDashoffset = off;

      // Only stretches near the window run their pulse. They all join the same clock,
      // so one that comes into view is in step with the ones already running.
      const live = f > 0 && s.x1 > x - 120 && s.x0 < x + W + 120;
      if (live !== s.live) {
        s.live = live;
        if (live) {
          s.amb.style.animationDelay = `${-(performance.now() % AMB_MS)}ms`;
          s.amb.classList.add("live");
        } else {
          s.amb.classList.remove("live");
        }
      }
      if (!drawAll && f > 0 && f < 1) {
        active = i;
        activeF = f;
      }
    });

    if (nib) {
      if (active >= 0) {
        const seg = segs[active];
        const pt = seg.els[0].getPointAtLength(seg.length * activeF);
        nib.setAttribute("cx", String(pt.x));
        nib.setAttribute("cy", String(pt.y));
        nib.style.display = "";
      } else {
        nib.style.display = "none";
      }
    }

    for (const r of reveals) {
      const on = reach > r.x;
      for (const e of r.els) e.classList.toggle("in", on);
    }

    /* The card being read is the one whose middle is nearest the reading line.
       It opens, its node grows, and the others fold up. A card has to beat the
       current one by a margin to take over, so the choice never flickers. */
    const readX = x + W * READ_AT;
    const dist = (s: StopInfo) => Math.abs(s.left + s.cardW / 2 - readX);
    let next = -1;
    let nextD = W * 0.4;
    stops.forEach((s, i) => {
      if (s.kind !== "card" && s.kind !== "results") return;
      const d = dist(s);
      if (d < nextD) {
        next = i;
        nextD = d;
      }
    });
    if (reading >= 0 && next !== reading && (next < 0 || dist(stops[reading]) - nextD < 40)) {
      if (dist(stops[reading]) < W * 0.4) next = reading;
    }
    if (next !== reading) {
      if (reading >= 0) {
        stops[reading].card.classList.remove("is-current");
        stops[reading].nodeEl?.classList.remove("is-cur");
      }
      if (next >= 0) {
        stops[next].card.classList.add("is-current");
        stops[next].nodeEl?.classList.add("is-cur");
        // Reading on to the next card sends a dash down its pole.
        if (!quiet) pulse(stops[next].flowEl);
      }
      reading = next;
    }

    if (rail) {
      const mid = x + W * 0.5;
      // Name the card that is open; between cards, the last stop passed.
      let cur: StopInfo | null = reading >= 0 ? stops[reading] : null;
      if (!cur) {
        for (const s of stops) {
          if (s.kind === "more" || s.kind === "end" || s.kind === "stamp") continue;
          if (s.nx <= mid) cur = s;
        }
      }
      if (railLine) railLine.textContent = cur ? cur.lineName : (rail.dataset.idleSection ?? "");
      if (railStop) railStop.textContent = cur ? cur.label : (rail.dataset.idleStop ?? "");
      rail.style.setProperty("--p", (maxX ? x / maxX : 0).toFixed(4));
      rail.dataset.hidden = x < 60 ? "true" : "false";
    }
  }

  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  const scheduleRefresh = () => {
    if (refreshRaf) return;
    refreshRaf = requestAnimationFrame(() => {
      refreshRaf = 0;
      refresh();
    });
  };

  /** Tabbing to something off screen brings it into view (the track is clipped, so the browser will not). */
  function onFocusIn(e: FocusEvent) {
    if (!horizontal || !(e.target instanceof HTMLElement)) return;
    const r = e.target.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return;
    if (r.left >= 24 && r.right <= W - 24) return;
    const trackX = r.left + currentX;
    const target = clamp(trackX - W * 0.2, 0, maxX);
    window.scrollTo({ top: pinTop + target * SPEED, behavior: "instant" });
  }

  /** Pointing at a chooser row or a card, or tabbing to one, sends a dash down its branch or pole. */
  function rowOf(target: EventTarget | null) {
    return target instanceof Element ? target.closest<HTMLElement>("[data-tile]") : null;
  }

  function cardOf(target: EventTarget | null) {
    return target instanceof Element ? target.closest<HTMLElement>("[data-card]") : null;
  }

  function pulseCard(card: HTMLElement) {
    pulse(stops.find((s) => s.card === card)?.flowEl);
  }

  function onOver(e: MouseEvent) {
    const row = rowOf(e.target);
    if (row !== litRow) {
      litRow = row;
      if (row && !(row as HTMLButtonElement).disabled) playFlow(row.dataset.tile ?? "");
    }
    const card = row ? null : cardOf(e.target);
    if (card !== litCard) {
      litCard = card;
      if (card) pulseCard(card);
    }
  }

  function onOut(e: MouseEvent) {
    const to = e.relatedTarget as Node | null;
    if (litRow && !litRow.contains(to)) litRow = null;
    if (litCard && !litCard.contains(to)) litCard = null;
  }

  function onRowFocus(e: FocusEvent) {
    if (!(e.target instanceof HTMLElement) || !e.target.matches(":focus-visible")) return;
    const row = rowOf(e.target);
    if (row) {
      playFlow(row.dataset.tile ?? "");
      return;
    }
    const card = cardOf(e.target);
    if (card) pulseCard(card);
  }

  /** A resize rebuilds the line only when the window really changed size, not when a phone's address bar came or went. */
  function onResize() {
    const w = window.innerWidth;
    const h = stableHeight();
    if (w === seenW && h === seenH) return;
    seenW = w;
    seenH = h;
    scheduleRefresh();
  }

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", onResize);
  window.addEventListener("hashchange", scheduleRefresh);
  stage.addEventListener("focusin", onFocusIn);
  stage.addEventListener("focusin", onRowFocus);
  stage.addEventListener("mouseover", onOver);
  stage.addEventListener("mouseout", onOut);
  reducedMq.addEventListener("change", scheduleRefresh);
  const ro = new ResizeObserver(scheduleRefresh);
  if (view) ro.observe(view);

  // First build with transitions off, so items already on screen appear in place.
  stage.dataset.engine = "boot";
  refresh();
  void stage.offsetHeight;
  stage.dataset.engine = "on";

  return {
    refresh,
    destroy() {
      destroyed = true;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("hashchange", scheduleRefresh);
      probe.remove();
      stage.removeEventListener("focusin", onFocusIn);
      stage.removeEventListener("focusin", onRowFocus);
      stage.removeEventListener("mouseover", onOver);
      stage.removeEventListener("mouseout", onOut);
      reducedMq.removeEventListener("change", scheduleRefresh);
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
      if (refreshRaf) cancelAnimationFrame(refreshRaf);
      vertical();
      delete stage.dataset.layout;
      stage.dataset.engine = "idle";
    },
  };
}
