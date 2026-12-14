"use client";

/*
 * Hand-drawn (Excalidraw-style) diagrams for the Reticket case study.
 *
 * Shapes are wobbly double strokes from a seeded PRNG, so the server render
 * and the client render are identical. Each diagram draws itself in when it
 * scrolls into view, then loops a short step animation while visible.
 * Without JS, or with prefers-reduced-motion, the finished picture shows.
 */

import { ReactNode, useEffect, useRef, useState } from "react";

/* ---------------------------------------------------------------- palette */

const C = {
  blue: { s: "#1971c2", f: "#a5d8ff" },
  green: { s: "#2f9e44", f: "#b2f2bb" },
  red: { s: "#e03131", f: "#ffc9c9" },
  yellow: { s: "#f08c00", f: "#ffec99" },
  orange: { s: "#e8590c", f: "#ffd8a8" },
  violet: { s: "#6741d9", f: "#d0bfff" },
  brand: { s: "var(--sk-brand)", f: "#c8ccff" },
} as const;
type Tone = keyof typeof C;

/* ------------------------------------------------------- rough primitives */

function rng(seed: number) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const n = (v: number) => Math.round(v * 10) / 10;

function lineD(x1: number, y1: number, x2: number, y2: number, seed: number, amp = 1.6) {
  const r = rng(seed);
  const j = (a: number) => (r() - 0.5) * 2 * a;
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const a = Math.min(amp, len * 0.03 + 0.4);
  // overshoot a little past each end, like a quick pen stroke
  const ox = ((x2 - x1) / len) * (1 + r() * 2);
  const oy = ((y2 - y1) / len) * (1 + r() * 2);
  const mx = (x1 + x2) / 2 + j(a * 1.4);
  const my = (y1 + y2) / 2 + j(a * 1.4);
  return `M${n(x1 - ox + j(a))} ${n(y1 - oy + j(a))}Q${n(mx)} ${n(my)} ${n(x2 + ox + j(a))} ${n(y2 + oy + j(a))}`;
}

function curveD(x1: number, y1: number, x2: number, y2: number, bow: number, seed: number) {
  const r = rng(seed);
  const j = (a: number) => (r() - 0.5) * 2 * a;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const cx = mx + (-(y2 - y1) / len) * bow + j(2);
  const cy = my + ((x2 - x1) / len) * bow + j(2);
  return { d: `M${n(x1 + j(1))} ${n(y1 + j(1))}Q${n(cx)} ${n(cy)} ${n(x2)} ${n(y2)}`, cx, cy };
}

function ellipseD(cx: number, cy: number, rx: number, ry: number, seed: number) {
  const r = rng(seed);
  const pts: [number, number][] = [];
  const steps = 18;
  const start = r() * Math.PI * 2;
  for (let i = 0; i <= steps + 2; i++) {
    const t = start + (i / steps) * Math.PI * 2;
    const k = 1 + (r() - 0.5) * 0.06;
    pts.push([cx + Math.cos(t) * rx * k, cy + Math.sin(t) * ry * k]);
  }
  let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i];
    const [nx, ny] = pts[i + 1];
    d += `Q${n(x)} ${n(y)} ${n((x + nx) / 2)} ${n((y + ny) / 2)}`;
  }
  return d;
}

/* --------------------------------------------------------------- elements */

type StrokeProps = { d: string; color?: string; w?: number; delay?: number; dash?: boolean };

function Stroke({ d, color = "var(--sk-ink)", w = 2, delay = 0, dash }: StrokeProps) {
  return (
    <path
      d={d}
      pathLength={dash ? undefined : 1}
      className={dash ? "sk-dashed" : "sk-stroke"}
      style={{ ["--d" as string]: `${delay}ms` }}
      fill="none"
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={dash ? "6 7" : undefined}
    />
  );
}

function Box({
  x, y, w, h, tone, seed, delay = 0, fill = "hachure", stroke,
}: {
  x: number; y: number; w: number; h: number; tone: Tone; seed: number;
  delay?: number; fill?: "hachure" | "solid" | "none"; stroke?: string;
}) {
  const col = stroke ?? C[tone].s;
  const sides = (s: number) =>
    lineD(x, y, x + w, y, s) + lineD(x + w, y, x + w, y + h, s + 1) +
    lineD(x + w, y + h, x, y + h, s + 2) + lineD(x, y + h, x, y, s + 3);
  const hach: string[] = [];
  if (fill === "hachure") {
    const gap = 9;
    for (let c = gap; c < w + h; c += gap) {
      // 45° lines: points where x' - y' = const, clipped to the box
      const x1 = x + Math.max(0, c - h), y1 = y + Math.min(h, c);
      const x2 = x + Math.min(w, c), y2 = y + Math.max(0, c - w);
      hach.push(lineD(x1, y1, x2, y2, seed + 50 + c, 0.8));
    }
  }
  return (
    <g>
      {fill === "solid" && (
        <rect x={x} y={y} width={w} height={h} rx={3} fill={C[tone].f} className="sk-fill" style={{ ["--d" as string]: `${delay + 200}ms` }} />
      )}
      {fill === "hachure" && (
        <g className="sk-fill sk-hachure" style={{ ["--d" as string]: `${delay + 250}ms` }}>
          <path d={hach.join("")} stroke={C[tone].f} strokeWidth={2.2} fill="none" strokeLinecap="round" />
        </g>
      )}
      <Stroke d={sides(seed)} color={col} delay={delay} />
      <Stroke d={sides(seed + 11)} color={col} w={1.2} delay={delay + 80} />
    </g>
  );
}

function Ellipse({ cx, cy, rx, ry, tone, seed, delay = 0, solid }: {
  cx: number; cy: number; rx: number; ry: number; tone: Tone; seed: number; delay?: number; solid?: boolean;
}) {
  return (
    <g>
      {solid && <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={C[tone].f} className="sk-fill" style={{ ["--d" as string]: `${delay + 200}ms` }} />}
      <Stroke d={ellipseD(cx, cy, rx, ry, seed)} color={C[tone].s} delay={delay} />
      <Stroke d={ellipseD(cx, cy, rx + 1, ry + 1, seed + 5)} color={C[tone].s} w={1.1} delay={delay + 60} />
    </g>
  );
}

function Arrow({ x1, y1, x2, y2, bow = 0, seed, delay = 0, color, dash }: {
  x1: number; y1: number; x2: number; y2: number; bow?: number; seed: number;
  delay?: number; color?: string; dash?: boolean;
}) {
  const { d, cx, cy } = curveD(x1, y1, x2, y2, bow, seed);
  const ang = Math.atan2(y2 - cy, x2 - cx);
  const L = 12;
  const head =
    lineD(x2, y2, x2 - L * Math.cos(ang - 0.45), y2 - L * Math.sin(ang - 0.45), seed + 3, 0.6) +
    lineD(x2, y2, x2 - L * Math.cos(ang + 0.45), y2 - L * Math.sin(ang + 0.45), seed + 4, 0.6);
  return (
    <g>
      <Stroke d={d} color={color} delay={delay} dash={dash} />
      <Stroke d={head} color={color} delay={delay + 250} />
    </g>
  );
}

function Check({ x, y, s = 1, seed, color = C.green.s, w = 3.2 }: { x: number; y: number; s?: number; seed: number; color?: string; w?: number }) {
  const d = lineD(x - 10 * s, y, x - 3 * s, y + 8 * s, seed, 0.5) + lineD(x - 3 * s, y + 8 * s, x + 12 * s, y - 10 * s, seed + 1, 0.6);
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />;
}

function Cross({ x, y, s = 1, seed, color = C.red.s, w = 3.2 }: { x: number; y: number; s?: number; seed: number; color?: string; w?: number }) {
  const d = lineD(x - 9 * s, y - 9 * s, x + 9 * s, y + 9 * s, seed, 0.6) + lineD(x + 9 * s, y - 9 * s, x - 9 * s, y + 9 * s, seed + 1, 0.6);
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />;
}

function Ticket({ x, y, w = 60, h = 34, tone = "orange", seed, delay = 0 }: {
  x: number; y: number; w?: number; h?: number; tone?: Tone; seed: number; delay?: number;
}) {
  // centred at (x, y); a stub line and two notches
  const l = x - w / 2, t = y - h / 2;
  const notch = h * 0.18;
  const outline =
    lineD(l, t, l + w, t, seed, 0.8) + lineD(l + w, t, l + w, t + h, seed + 1, 0.8) +
    lineD(l + w, t + h, l, t + h, seed + 2, 0.8) + lineD(l, t + h, l, t, seed + 3, 0.8);
  return (
    <g>
      <rect x={l} y={t} width={w} height={h} rx={2} fill={C[tone].f} className="sk-fill" style={{ ["--d" as string]: `${delay + 150}ms` }} />
      <circle cx={l + w * 0.68} cy={t} r={notch} fill="var(--sk-paper)" />
      <circle cx={l + w * 0.68} cy={t + h} r={notch} fill="var(--sk-paper)" />
      <Stroke d={outline} color={C[tone].s} delay={delay} />
      <Stroke d={lineD(l + w * 0.68, t + notch + 2, l + w * 0.68, t + h - notch - 2, seed + 9, 0.5)} color={C[tone].s} w={1.3} delay={delay + 120} dash />
    </g>
  );
}

function T({ x, y, children, size = 20, anchor = "middle", color = "var(--sk-ink)", className, style }: {
  x: number; y: number; children: ReactNode; size?: number; anchor?: "start" | "middle" | "end";
  color?: string; className?: string; style?: React.CSSProperties;
}) {
  return (
    <text x={x} y={y} fontSize={size} textAnchor={anchor} fill={color} className={`sk-text ${className ?? ""}`} style={style}>
      {children}
    </text>
  );
}

function Lines({ x, y, lines, size = 20, gap = 1.15, anchor = "middle", color }: {
  x: number; y: number; lines: string[]; size?: number; gap?: number; anchor?: "start" | "middle" | "end"; color?: string;
}) {
  return (
    <T x={x} y={y} size={size} anchor={anchor} color={color}>
      {lines.map((l, i) => (
        <tspan key={i} x={x} dy={i === 0 ? 0 : size * gap}>{l}</tspan>
      ))}
    </T>
  );
}

/* ------------------------------------------------------------ animation */

/**
 * Steps 0..final while the figure is on screen, holds on the last step,
 * then starts again. Before hydration (and with reduced motion) it sits on
 * `final`, so the server HTML shows the finished picture.
 */
function useSketch(final: number, stepMs = 650, holdMs = 3200) {
  const ref = useRef<HTMLElement>(null);
  const [armed, setArmed] = useState(false);
  const [inView, setInView] = useState(false);
  const [step, setStep] = useState(final);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setArmed(true);
    setStep(0);
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!armed || !inView) return;
    // let the outline draw in before the story starts
    const wait = step === 0 ? 1100 : step >= final ? holdMs : stepMs;
    const id = window.setTimeout(() => setStep((s) => (s >= final ? 0 : s + 1)), wait);
    return () => window.clearTimeout(id);
  }, [armed, inView, step, final, stepMs, holdMs]);

  return { ref, armed, inView, step };
}

function Figure({
  label, caption, viewBox, sketch, children,
}: {
  label: string; caption: string; viewBox: string;
  sketch: ReturnType<typeof useSketch>; children: ReactNode;
}) {
  return (
    <figure
      ref={sketch.ref}
      className="rt-sketch not-prose"
      data-armed={sketch.armed || undefined}
      data-in={sketch.inView || undefined}
    >
      <svg viewBox={viewBox} role="img" aria-label={label} className="rt-sketch-svg">
        {children}
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

const on = (cond: boolean) => (cond ? "sk-on" : "sk-off");

/* ------------------------------------------------- 1. one ticket, ten buyers */

export function ReticketTenBuyers() {
  const FINAL = 14;
  const s = useSketch(FINAL, 380, 3600);
  const { step } = s;

  const seller = { x: 120, y: 215 };
  const cols = [310, 390, 470, 550, 630];
  const rows = [150, 300];
  const phones = rows.flatMap((py) => cols.map((px) => ({ x: px, y: py })));

  return (
    <Figure
      sketch={s}
      viewBox="0 0 720 420"
      label="One seller sends the same ticket to ten buyers. At the gate, one gets in and nine are turned away."
      caption="One screenshot, ten payments. The gate finds out last."
    >
      <T x={120} y={120} size={22}>1 real ticket</T>
      <Box x={40} y={140} w={160} h={150} tone="orange" seed={11} />
      <Ticket x={seller.x} y={seller.y - 8} seed={21} delay={300} />
      <T x={120} y={272} size={22}>seller</T>

      <T x={470} y={70} size={22}>10 buyers, same story, 10 payments</T>
      <Arrow x1={210} y1={215} x2={262} y2={215} seed={31} delay={500} />

      {phones.map((p, i) => {
        const won = i === 0;
        const stamped = won ? step >= 12 : step >= 13;
        return (
          <g key={i}>
            <g className={stamped ? (won ? "sk-glow-green" : "sk-tint-red") : ""} style={{ transitionDelay: `${won ? 0 : (i - 1) * 110}ms` }}>
              <Box x={p.x - 24} y={p.y - 40} w={48} h={80} tone="blue" seed={100 + i * 7} delay={350 + i * 60} fill="solid" stroke="var(--sk-ink)" />
              <Stroke d={lineD(p.x - 7, p.y + 31, p.x + 7, p.y + 31, 400 + i, 0.4)} w={1.6} delay={600 + i * 60} />
            </g>
            <g
              className={`sk-stamp ${on(stamped)}`}
              style={{ transitionDelay: `${won ? 0 : (i - 1) * 110}ms` }}
            >
              {won ? <Check x={p.x} y={p.y + 58} seed={500} /> : <Cross x={p.x} y={p.y + 58} s={0.8} seed={500 + i} />}
            </g>
          </g>
        );
      })}

      {/* the copies flying out */}
      {phones.map((p, i) => {
        const sent = step >= i + 1;
        return (
          <g
            key={`c${i}`}
            className={`sk-fly ${sent ? "sk-on" : "sk-off"}`}
            style={{ transform: sent ? `translate(${p.x - seller.x}px, ${p.y - 8 - (seller.y - 8)}px) scale(0.5)` : "translate(0px, 0px) scale(0.5)", transformOrigin: `${seller.x}px ${seller.y - 8}px` }}
          >
            <Ticket x={seller.x} y={seller.y - 8} seed={21} />
          </g>
        );
      })}

      <g className={`sk-reveal ${on(step >= 12)}`}>
        <T x={392} y={402} size={22} anchor="start" color={C.green.s}>green once.</T>
      </g>
      <g className={`sk-reveal ${on(step >= 13)}`}>
        <T x={520} y={402} size={22} anchor="start" color={C.red.s}>then only red.</T>
      </g>
      <g className={`sk-reveal ${on(step >= 12)}`}>
        <T x={382} y={402} size={22} anchor="end">the scanner:</T>
      </g>
    </Figure>
  );
}

/* ----------------------------------------- 2. in-house check vs. a proof */

export function ReticketTamperProof() {
  const FINAL = 6;
  const s = useSketch(FINAL, 900, 3400);
  const { step } = s;

  const xs = [89, 360, 626];
  const pos = (lane: "a" | "b") => {
    const i = step <= 1 ? 0 : step <= 3 ? 1 : 2;
    return xs[i] - xs[0] + (lane === "a" ? 0 : 0);
  };
  const edited = step >= 3;

  return (
    <Figure
      sketch={s}
      viewBox="0 0 720 470"
      label="Top: a check that runs on the seller's phone; a proxy changes the price and the marketplace accepts it. Bottom: with Reclaim the same edit breaks the proof, and Reticket gets the unchanged price."
      caption="Same proxy, same edit. Only one of these checks notices."
    >
      {/* lane A */}
      <T x={24} y={34} size={22} anchor="start" color={C.red.s}>an in-house check, running on the seller&apos;s phone</T>
      <Box x={24} y={110} w={130} h={66} tone="blue" seed={201} />
      <Lines x={89} y={138} lines={["ticketing", "site"]} size={19} />
      <Box x={290} y={110} w={140} h={66} tone="orange" seed={211} delay={150} />
      <Lines x={360} y={138} lines={["seller's phone", "+ a proxy"]} size={19} />
      <Box x={556} y={110} w={140} h={66} tone="violet" seed={221} delay={300} />
      <Lines x={626} y={148} lines={["marketplace"]} size={19} />
      <Arrow x1={162} y1={143} x2={282} y2={143} seed={231} delay={450} />
      <Arrow x1={438} y1={143} x2={548} y2={143} seed={241} delay={550} />

      <g className="sk-move" style={{ transform: `translateX(${pos("a")}px)` }}>
        <g className={edited ? "sk-shake" : ""}>
          <Box x={89 - 62} y={58} w={124} h={36} tone={edited ? "red" : "yellow"} seed={251} fill="solid" stroke={edited ? C.red.s : "var(--sk-ink)"} delay={650} />
          <T x={89} y={82} size={18} color={edited ? C.red.s : "var(--sk-ink)"}>{edited ? "price 20,000" : "price 2,000"}</T>
        </g>
      </g>
      <g className={`sk-reveal ${on(step >= 5)}`}>
        <Ellipse cx={626} cy={210} rx={92} ry={22} tone="red" seed={261} />
        <T x={626} y={217} size={19} color={C.red.s}>accepted. fooled.</T>
      </g>
      <g className={`sk-reveal ${on(step >= 3)}`}>
        <T x={360} y={205} size={17} color={C.red.s}>edits the response</T>
      </g>

      <Stroke d={lineD(24, 248, 696, 248, 271, 1)} dash color="var(--sk-muted)" w={1.5} />

      {/* lane B */}
      <T x={24} y={286} size={22} anchor="start" color={C.brand.s}>Reclaim: a proof from the site&apos;s own servers</T>
      <Box x={24} y={362} w={130} h={66} tone="blue" seed={301} delay={200} />
      <Lines x={89} y={390} lines={["ticketing", "site's servers"]} size={19} />
      <Box x={290} y={362} w={140} h={66} tone="orange" seed={311} delay={350} />
      <Lines x={360} y={390} lines={["seller's phone", "+ a proxy"]} size={19} />
      <Box x={556} y={362} w={140} h={66} tone="green" seed={321} delay={500} />
      <Lines x={626} y={400} lines={["Reticket"]} size={21} />
      <Arrow x1={162} y1={395} x2={282} y2={395} seed={331} delay={650} />
      <Arrow x1={438} y1={395} x2={548} y2={395} seed={341} delay={750} />

      <g className="sk-move" style={{ transform: `translateX(${pos("b")}px)` }}>
        <Box x={89 - 62} y={310} w={124} h={36} tone="yellow" seed={351} fill="solid" stroke="var(--sk-ink)" delay={850} />
        <T x={89} y={334} size={18}>price 2,000</T>
        {/* the seal */}
        <circle cx={89 + 66} cy={312} r={11} fill={C.brand.s} className="sk-fill" style={{ ["--d" as string]: "1000ms" }} />
        <Check x={89 + 66} y={312} s={0.42} seed={361} color="#fff" w={2.4} />
      </g>
      <g className={`sk-reveal ${on(step >= 3)}`}>
        <T x={378} y={457} size={17} color={C.red.s}>any edit breaks the proof</T>
      </g>
      <g className={`sk-reveal ${on(step >= 5)}`}>
        <T x={626} y={457} size={18} color={C.green.s}>verified, unchanged</T>
      </g>
    </Figure>
  );
}

/* ------------------------------------------------------ 3. about a minute */

export function ReticketMinuteFlow() {
  const FINAL = 5;
  const s = useSketch(FINAL, 950, 3000);
  const { step } = s;

  const steps: { lines: string[]; tone: Tone; note?: string[] }[] = [
    { lines: ["pick", "the show"], tone: "blue" },
    { lines: ["tap", "verify"], tone: "violet", note: ["nothing", "to upload"] },
    { lines: ["sign in where", "you booked"], tone: "yellow", note: ["password stays", "with the site"] },
    { lines: ["listing ready,", "price capped"], tone: "green", note: ["no review", "queue"] },
  ];
  const X = [24, 201, 378, 555];
  const W = 141;
  const hand = (Math.min(step, 4) / 4) * 300;

  return (
    <Figure
      sketch={s}
      viewBox="0 0 720 315"
      label="Four steps for a seller: pick the show, tap verify, sign in where you booked, and the listing is ready with the price capped. About a minute."
      caption="From picking the show to a live listing: about a minute."
    >
      <Ellipse cx={300} cy={70} rx={40} ry={40} tone="violet" seed={401} solid />
      <Stroke d={lineD(292, 26, 308, 26, 402, 0.4)} color={C.violet.s} w={4} />
      <g className="sk-hand" style={{ transform: `rotate(${hand}deg)`, transformOrigin: "300px 70px" }}>
        <path d={lineD(300, 70, 300, 42, 403, 0.4)} stroke="var(--sk-ink)" strokeWidth={3} strokeLinecap="round" fill="none" />
      </g>
      <circle cx={300} cy={70} r={3.5} fill="var(--sk-ink)" />
      <T x={360} y={66} size={26} anchor="start">about a minute</T>
      <T x={360} y={94} size={19} anchor="start" color="var(--sk-muted)">the quickest: 30 seconds</T>

      {steps.map((st, i) => {
        const active = step === i + 1;
        const done = step > i + 1;
        return (
          <g key={i}>
            <g className={`sk-step ${active ? "is-active" : ""} ${done ? "is-done" : ""}`} style={{ transformOrigin: `${X[i] + W / 2}px 205px` }}>
              <Box x={X[i]} y={160} w={W} h={90} tone={st.tone} seed={410 + i * 13} delay={200 + i * 150} fill={active || done ? "solid" : "hachure"} />
              <T x={X[i] + 16} y={150} size={18} anchor="start" color={C[st.tone].s}>{`${i + 1}`}</T>
              <Lines x={X[i] + W / 2} y={200} lines={st.lines} size={20} />
            </g>
            {i < 3 && <Arrow x1={X[i] + W + 4} y1={205} x2={X[i + 1] - 6} y2={205} seed={470 + i} delay={600 + i * 150} />}
            {st.note && (
              <g className={`sk-reveal ${on(step >= i + 1)}`}>
                <Lines x={X[i] + W / 2} y={282} lines={st.note} size={17} color="var(--sk-muted)" />
              </g>
            )}
          </g>
        );
      })}
      <g className={`sk-reveal ${on(step >= 4)}`}>
        <Check x={X[3] + W - 4} y={166} seed={490} />
      </g>
    </Figure>
  );
}

/* ------------------------------------------------- 4. where the money waits */

export function ReticketMoneyTimeline() {
  const FINAL = 5;
  const s = useSketch(FINAL, 1000, 3200);
  const { step } = s;

  const M = [100, 280, 460, 640];
  const tones: Tone[] = ["orange", "blue", "violet", "green"];
  const top = ["seller lists", "buyer pays", "show night", "after the show"];
  const below = [
    ["ticket checked", "+ a deposit"],
    ["money held,", "not sent on"],
    ["buyer goes in"],
    ["seller", "gets paid"],
  ];
  // the money: hidden, then held at 2 and 3, then paid out at 4
  const moneyAt = step >= 4 ? M[3] : M[1];
  const moneyVisible = step >= 2;
  const dotAt = M[Math.max(0, Math.min(3, step - 1))];

  return (
    <Figure
      sketch={s}
      viewBox="0 0 720 280"
      label="Timeline: the seller lists a checked ticket and puts down a deposit; the buyer pays and the money is held; the buyer goes to the show; after the show the seller gets paid."
      caption="The buyer's money waits until the show is over."
    >
      <Stroke d={lineD(50, 170, 690, 170, 501, 1.2) + lineD(50, 171, 690, 169, 502, 1.2)} delay={100} />

      {M.map((x, i) => (
        <g key={i}>
          <Ellipse cx={x} cy={170} rx={14} ry={14} tone={tones[i]} seed={510 + i * 3} delay={300 + i * 150} solid />
          <T x={x} y={124} size={21}>{top[i]}</T>
          <g className={`sk-reveal ${on(step >= i + 1)}`}>
            <Lines x={x} y={222} lines={below[i]} size={18} color={C[tones[i]].s} />
          </g>
        </g>
      ))}

      <g className={`sk-reveal ${on(step >= 1)}`}>
        <Check x={M[0] + 26} y={146} s={0.8} seed={530} />
      </g>

      {/* held: a dashed vault around milestones 2–3 */}
      <g className={`sk-reveal ${on(step >= 2 && step < 4)}`}>
        <Stroke d={lineD(232, 28, 508, 28, 541, 1) + lineD(508, 28, 508, 94, 542, 1) + lineD(508, 94, 232, 94, 543, 1) + lineD(232, 94, 232, 28, 544, 1)} dash color={C.blue.s} w={1.8} />
        <T x={430} y={66} size={17} color={C.blue.s}>held by Reticket</T>
      </g>

      <g className={`sk-move ${moneyVisible ? "sk-on" : "sk-off"}`} style={{ transform: `translateX(${moneyAt - M[1]}px)` }}>
        <Ellipse cx={M[1]} cy={70} rx={40} ry={18} tone="yellow" seed={551} solid />
        <T x={M[1]} y={78} size={17}>money</T>
      </g>

      <g className="sk-move" style={{ transform: `translateX(${dotAt - M[0]}px)` }}>
        <circle cx={M[0]} cy={170} r={5} fill="var(--sk-ink)" className={step >= 1 ? "sk-on" : "sk-off"} />
      </g>
    </Figure>
  );
}
