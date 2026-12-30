"use client";

import { useEffect, useState } from "react";

type NetworkInformation = { saveData?: boolean; effectiveType?: string };

const SLOW_CONNECTIONS = new Set(["slow-2g", "2g", "3g"]);

type DeferredVideoOptions = {
  skipOnSlowNetwork?: boolean;
  /**
   * Wait this long before the file may download. 0 keeps the previous
   * behavior: start as soon as the load event fires. A decorative hero
   * should pass a long delay so the file stays out of the first load.
   */
  afterLoadMs?: number;
  /** Also start on the first pointer, key, or scroll. */
  onInteraction?: boolean;
};

/**
 * Gates a cover video so it does not compete with the first paint.
 *
 * With `skipOnSlowNetwork`, it stays false when the browser reports Save-Data
 * or a 3G-or-slower connection: the poster is shown and the video never loads.
 * Use that only for decorative videos the page works without.
 */
export function useDeferredVideo({
  skipOnSlowNetwork = false,
  afterLoadMs = 0,
  onInteraction = false,
}: DeferredVideoOptions = {}) {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (skipOnSlowNetwork) {
      const connection = (
        navigator as Navigator & { connection?: NetworkInformation }
      ).connection;
      if (
        connection?.saveData ||
        SLOW_CONNECTIONS.has(connection?.effectiveType ?? "")
      ) {
        return;
      }
    }

    let cancelled = false;
    const enable = () => {
      if (cancelled) return;
      cancelled = true;
      setAllowed(true);
    };

    const cleanups: Array<() => void> = [];

    if (onInteraction) {
      const events = ["pointerdown", "keydown", "scroll"] as const;
      for (const event of events) {
        window.addEventListener(event, enable, { once: true, passive: true });
        cleanups.push(() => window.removeEventListener(event, enable));
      }
    }

    if (afterLoadMs > 0) {
      const id = window.setTimeout(enable, afterLoadMs);
      cleanups.push(() => window.clearTimeout(id));
    } else {
      const start = () => {
        const id = window.setTimeout(enable, 0);
        cleanups.push(() => window.clearTimeout(id));
      };
      if (document.readyState === "complete") start();
      else {
        window.addEventListener("load", start, { once: true });
        cleanups.push(() => window.removeEventListener("load", start));
      }
    }

    return () => {
      cancelled = true;
      for (const cleanup of cleanups) cleanup();
    };
  }, [skipOnSlowNetwork, afterLoadMs, onInteraction]);

  return allowed;
}
