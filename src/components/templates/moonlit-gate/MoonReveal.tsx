"use client";

import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import type { MoonlitGateInvitation } from "@/data/moonlit-gate";
import styles from "./MoonReveal.module.css";

const COPY = {
  en: {
    hint: "Slide the shadow away to see the full moon",
    reveal: "Reveal the full moon",
    await: "The details await",
    and: "&",
  },
  ar: {
    hint: "اسحب الضل وخلّي القمر يكمل",
    reveal: "كمّل القمر",
    await: "التفاصيل مستنياك",
    and: "و",
  },
} as const;

/** Where the eclipse shadow rests, as a share of the moon's width: a thin crescent stays lit. */
const REST = 0.16;
/** Shadow offset (share of width) past which a release completes the reveal. */
const REVEAL_AT = 0.55;

// Fixed values (not Math.random) so server and client markup match.
const SPARKS = Array.from({ length: 24 }, (_, i) => ({
  angle: (360 / 24) * i,
  dist: 150 + (i % 4) * 22,
  size: 3 + (i % 3),
  delay: (i % 6) * 70,
}));

const PHASES = 7;

// Small background dots drifting slowly, each on its own path. Fixed values
// (not Math.random) so server and client markup match.
const SKY_DOTS = Array.from({ length: 34 }, (_, i) => ({
  x: (i * 37 + 11) % 100,
  y: (i * 53 + 7) % 100,
  size: 1 + (i % 3) * 0.5,
  opacity: 0.35 + (i % 4) * 0.12,
  dx: ((i % 5) - 2) * 6,
  dy: -8 - (i % 4) * 4,
  dur: 9 + (i % 6) * 1.5,
  delay: -((i * 1.7) % 12),
}));

export default function MoonReveal({
  data,
  ready,
}: {
  data: MoonlitGateInvitation;
  /** False while the gate intro still covers the page. */
  ready: boolean;
}) {
  const t = COPY[data.lang];
  const { couple, dateLabel, venue } = data;
  // Arabic reads right to left: the shadow leaves towards the left.
  const dir = data.lang === "ar" ? -1 : 1;

  const [revealed, setRevealed] = useState(false);
  const [offset, setOffset] = useState(REST);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; width: number; from: number } | null>(null);

  const reveal = () => {
    drag.current = null;
    setDragging(false);
    setOffset(1.15);
    setRevealed(true);
  };

  const onDown = (event: PointerEvent<HTMLDivElement>) => {
    if (revealed) return;
    drag.current = {
      x: event.clientX,
      width: event.currentTarget.getBoundingClientRect().width,
      from: offset,
    };
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const moved = ((event.clientX - d.x) / d.width) * dir;
    setOffset(Math.min(1.1, Math.max(0, d.from + moved)));
  };

  const onUp = () => {
    if (!drag.current) return;
    if (offset >= REVEAL_AT) reveal();
    else {
      drag.current = null;
      setDragging(false);
      setOffset(REST);
    }
  };

  // 0 = crescent, 1 = full moon.
  const progress = revealed ? 1 : Math.min(1, Math.max(0, (offset - REST) / (REVEAL_AT - REST)));

  return (
    <section
      className={styles.hero}
      data-revealed={revealed ? "true" : "false"}
      data-ready={ready ? "true" : "false"}
      aria-label={`${couple.first} ${t.and} ${couple.second}`}
      style={{ "--p": progress } as CSSProperties}
    >
      <div className={styles.stars} aria-hidden="true">
        {SKY_DOTS.map((dot, i) => (
          <i
            key={i}
            style={
              {
                left: `${dot.x}%`,
                top: `${dot.y}%`,
                opacity: dot.opacity,
                "--s": `${dot.size}px`,
                "--dx": `${dot.dx}px`,
                "--dy": `${dot.dy}px`,
                "--dur": `${dot.dur}s`,
                animationDelay: `${dot.delay}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <p className={styles.headline}>{data.headline}</p>

      <div className={styles.stage}>
        <CrescentGlow />
        <CrescentFrame />

        <div
          className={styles.moon}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={data.portrait.src}
            alt={data.portrait.alt}
            className={styles.photo}
            style={data.portrait.focus ? { objectPosition: data.portrait.focus } : undefined}
            fetchPriority="high"
            draggable={false}
          />
          <span className={styles.surface} aria-hidden="true" />
          <span
            className={styles.shadow}
            aria-hidden="true"
            style={{
              transform: `translateX(${offset * 100 * dir}%)`,
              transition: dragging ? "none" : undefined,
            }}
          >
            {revealed ? null : (
              // Swipe hint: arrows glide the way the guest should drag.
              <span className={styles.swipe}>
                <span className={styles.arrows}>
                  <i />
                  <i />
                  <i />
                </span>
              </span>
            )}
          </span>
        </div>

        {revealed ? (
          <span className={styles.sparks} aria-hidden="true">
            {SPARKS.map((spark, i) => (
              <i
                key={i}
                style={
                  {
                    "--a": `${spark.angle}deg`,
                    "--d": `${spark.dist}px`,
                    "--s": `${spark.size}px`,
                    animationDelay: `${spark.delay}ms`,
                  } as CSSProperties
                }
              />
            ))}
          </span>
        ) : null}
      </div>

      <Phases progress={progress} dir={dir} />

      <div className={styles.below}>
        {revealed ? (
          <h1 className={styles.names}>
            <span className={styles.name}>{couple.first}</span>
            <span className={`${styles.name} ${styles.amp}`}>{t.and}</span>
            <span className={`${styles.name} ${styles.nameSecond}`}>{couple.second}</span>
          </h1>
        ) : (
          <p className={styles.hint}>{t.hint}</p>
        )}

        <p className={styles.dateLine}>
          {dateLabel.weekday} · {data.shortDate} · {venue.city.split(/[,،]/)[0]}
        </p>

        {revealed ? (
          <p className={styles.await}>
            {t.await}
            <span className={styles.awaitLine} />
          </p>
        ) : (
          <button type="button" className={styles.revealButton} onClick={reveal}>
            {t.reveal}
          </button>
        )}
      </div>
    </section>
  );
}

/*
 * Crescent geometry on a 400 x 400 box. The crescent follows a circle round
 * the left of the portrait and tapers smoothly to needle-fine horns (no hard
 * corners). The portrait circle (centre 222 / 200, radius 150) matches
 * .moon's left 18% / top 12.5% / width 75% in MoonReveal.module.css.
 */
const MOON = { x: 200, y: 200, r: 170 };
/** Thickness at the widest point (the far left). */
const THICK = 34;
/** Horns reach this many degrees either side of the far left. */
const SPAN = 122;
const STEPS = 72;

function round(n: number) {
  return Math.round(n * 100) / 100;
}

/** Width at `deg` degrees from the far left: full in the middle, 0 at the horns. */
function widthAt(deg: number) {
  const k = Math.cos(((deg / SPAN) * Math.PI) / 2);
  return THICK * Math.pow(Math.max(0, k), 1.35);
}

function point(deg: number, radius: number) {
  const a = ((180 + deg) * Math.PI) / 180;
  return `${round(MOON.x + Math.cos(a) * radius)} ${round(MOON.y + Math.sin(a) * radius)}`;
}

function crescentPath() {
  const outer: string[] = [];
  const inner: string[] = [];
  for (let i = 0; i <= STEPS; i++) {
    const deg = -SPAN + (2 * SPAN * i) / STEPS;
    outer.push(point(deg, MOON.r));
    inner.unshift(point(deg, MOON.r - widthAt(deg)));
  }
  return `M${outer.join(" L")} L${inner.join(" L")} Z`;
}

/** Beaded line just outside the crescent, stopping short of the horns. */
function beadArc(pad: number, reach: number) {
  const from = point(-reach, MOON.r + pad);
  const to = point(reach, MOON.r + pad);
  return `M${from} A${MOON.r + pad} ${MOON.r + pad} 0 1 1 ${to}`;
}

const CRESCENT = crescentPath();
const CRESCENT_OUTER = beadArc(9, SPAN - 22);

/** Stars by the crescent's open side: [x, y, size, delay s]. */
const BITE_STARS = [
  [366, 62, 10, 0],
  [396, 150, 5, 1.1],
  [392, 300, 7, 2],
  [350, 372, 4, 0.6],
];

function Star({ x, y, size, delay }: { x: number; y: number; size: number; delay: number }) {
  return (
    <path
      className={styles.star}
      style={{ animationDelay: `${delay}s`, transformOrigin: `${x}px ${y}px` }}
      d={`M${x} ${y - size} Q${x + size * 0.18} ${y - size * 0.18} ${x + size} ${y} Q${x + size * 0.18} ${y + size * 0.18} ${x} ${y + size} Q${x - size * 0.18} ${y + size * 0.18} ${x - size} ${y} Q${x - size * 0.18} ${y - size * 0.18} ${x} ${y - size} Z`}
      fill="#f1dba5"
    />
  );
}

/** Halo behind the crescent. */
function CrescentGlow() {
  return (
    <svg viewBox="0 0 400 400" className={styles.glow} aria-hidden="true">
      <defs>
        <filter id="mg-crescent-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>
      <path d={CRESCENT} fill="#ffe2a6" filter="url(#mg-crescent-glow)" />
    </svg>
  );
}

/** Thin gold crescent with a beaded outline and stars by its open side. */
function CrescentFrame() {
  return (
    <svg viewBox="0 0 400 400" className={styles.frame} aria-hidden="true">
      <defs>
        <linearGradient id="mg-crescent-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4e0ad" />
          <stop offset="0.55" stopColor="#d8b46e" />
          <stop offset="1" stopColor="#a9803f" />
        </linearGradient>
        <linearGradient id="mg-crescent-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="0.45" stopColor="#f1dfb4" />
          <stop offset="1" stopColor="#c99f57" />
        </linearGradient>
      </defs>
      <path d={CRESCENT} fill="url(#mg-crescent-fill)" stroke="url(#mg-crescent-gold)" strokeWidth="0.8" strokeLinejoin="round" />
      <path
        d={CRESCENT_OUTER}
        fill="none"
        stroke="#d8b46e"
        strokeWidth="2.2"
        strokeDasharray="0 10"
        strokeLinecap="round"
        opacity="0.8"
      />
      {BITE_STARS.map(([x, y, size, delay]) => (
        <Star key={`${x}-${y}`} x={x} y={y} size={size} delay={delay} />
      ))}
    </svg>
  );
}

/** Seven moon phases, new to full; each lights up as the moon fills. */
function Phases({ progress, dir }: { progress: number; dir: number }) {
  return (
    <div className={styles.phases} aria-hidden="true">
      {Array.from({ length: PHASES }, (_, i) => {
        const share = i / (PHASES - 1); // 0 new … 1 full
        const lit = progress >= share - 0.001;
        // Shadow disc slides from covering the moon (0) to fully off it (2r).
        const shift = share * 20 * dir;
        return (
          <svg key={i} viewBox="0 0 20 20" className={styles.phase} data-lit={lit ? "true" : "false"}>
            <defs>
              <clipPath id={`mg-phase-${i}`}>
                <circle cx="10" cy="10" r="7" />
              </clipPath>
            </defs>
            <circle cx="10" cy="10" r="7" className={styles.phaseLight} />
            <circle cx={10 + shift} cy="10" r="7.4" className={styles.phaseShadow} clipPath={`url(#mg-phase-${i})`} />
            <circle cx="10" cy="10" r="7" fill="none" className={styles.phaseRim} />
          </svg>
        );
      })}
    </div>
  );
}
