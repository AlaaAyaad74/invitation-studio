"use client";

import { useEffect, useState } from "react";

type TypeTextProps = {
  text: string;
  className?: string;
  /** ms per character. */
  speed?: number;
  /** ms before the first character. */
  delay?: number;
  /** Wait for this window event before typing (e.g. the envelope opening). */
  startEvent?: string;
  /** false holds the typing back (e.g. until the fonts have loaded). */
  active?: boolean;
};

/**
 * Types `text` one character at a time. The full text is always in the
 * page for screen readers; only the visible copy is typed.
 */
export default function TypeText({
  text,
  className,
  speed = 70,
  delay = 0,
  startEvent,
  active = true,
}: TypeTextProps) {
  const [shown, setShown] = useState(0);
  const [started, setStarted] = useState(!startEvent);

  useEffect(() => {
    if (!startEvent) return;
    const start = () => setStarted(true);
    window.addEventListener(startEvent, start);
    return () => window.removeEventListener(startEvent, start);
  }, [startEvent]);

  useEffect(() => {
    if (!started || !active) return;
    let count = 0;
    let timer = window.setTimeout(function tick() {
      count += 1;
      setShown(count);
      if (count < text.length) timer = window.setTimeout(tick, speed);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [started, active, text, speed, delay]);

  return (
    <span className={className}>
      <span aria-hidden="true">{Array.from(text).slice(0, shown).join("")}</span>
      <span className="sr-only">{text}</span>
    </span>
  );
}
