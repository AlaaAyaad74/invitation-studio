"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LuEllipsis, LuEye, LuPencil } from "react-icons/lu";

/**
 * "…" button with Open / Edit for one request row. The menu is position:
 * fixed so the table's scroll container can't clip it.
 */
export default function RowActions({ id }: { id: string }) {
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!pos) return;
    const close = () => setPos(null);
    const onDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!menu.current?.contains(target) && !button.current?.contains(target)) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        button.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [pos]);

  function toggle() {
    if (pos) return setPos(null);
    const rect = button.current!.getBoundingClientRect();
    setPos({ top: rect.bottom + 6, right: window.innerWidth - rect.right });
  }

  const item =
    "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink transition hover:bg-ivory focus-visible:bg-ivory focus-visible:outline-none";

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-label="Actions"
        aria-haspopup="menu"
        aria-expanded={Boolean(pos)}
        onClick={toggle}
        className={`inline-flex size-8 items-center justify-center rounded-full text-ink-muted transition hover:bg-ink/5 hover:text-ink ${
          pos ? "bg-ink/5 text-ink" : ""
        }`}
      >
        <LuEllipsis aria-hidden className="size-5" />
      </button>
      {pos ? (
        <div
          ref={menu}
          role="menu"
          style={{ top: pos.top, right: pos.right }}
          className="fixed z-50 w-40 rounded-xl border border-ink/10 bg-white p-1 text-left shadow-xl"
        >
          <Link role="menuitem" href={`/admin/requests/${id}`} className={item} onClick={() => setPos(null)}>
            <LuEye aria-hidden className="size-4 text-ink-muted" />
            Open
          </Link>
          <Link role="menuitem" href={`/admin/requests/${id}/edit`} className={item} onClick={() => setPos(null)}>
            <LuPencil aria-hidden className="size-4 text-ink-muted" />
            Edit
          </Link>
        </div>
      ) : null}
    </>
  );
}
