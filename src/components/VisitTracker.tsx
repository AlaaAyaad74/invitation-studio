"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export default function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof navigator !== "undefined" && "webdriver" in navigator && navigator.webdriver) {
      return;
    }
    // The owner's dashboard is not site traffic.
    if (pathname.startsWith("/admin")) return;

    let cancelled = false;
    const send = () => {
      if (cancelled) return;
      void fetch("/api/visits", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ path: pathname }),
        keepalive: true,
      });
    };

    // Stay off the critical path: wait for idle (or a short fallback).
    let idleId = 0;
    let timeoutId = 0;
    const ric = window.requestIdleCallback?.bind(window);
    if (ric) {
      idleId = ric(send, { timeout: 4000 });
    } else {
      timeoutId = window.setTimeout(send, 2500);
    }

    return () => {
      cancelled = true;
      if (idleId && window.cancelIdleCallback) window.cancelIdleCallback(idleId);
      if (timeoutId) window.clearTimeout(timeoutId);
    };
  }, [pathname]);

  return null;
}
