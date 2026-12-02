"use client";

import { useState, type FormEvent } from "react";
import { whatsappUrl } from "@/lib/whatsapp";
import type { Lang } from "@/lib/i18n";
import styles from "./FloralToile.module.css";

const COPY = {
  en: {
    heading: "Guestbook",
    intro: "Leave a few words for the couple. They will arrive on WhatsApp.",
    name: "Your name",
    message: "Your wishes",
    placeholder: "Wishing you a lifetime of love and happiness…",
    send: "Send wishes",
    title: (first: string, second: string) => `Wishes for ${first} & ${second}`,
  },
  ar: {
    heading: "دفتر التهاني",
    intro: "اكتب كلمتين للعروسين، هيوصلوا لهم على واتساب.",
    name: "اسمك",
    message: "تهنئتك",
    placeholder: "ألف مبروك، ربنا يتمم بخير…",
    send: "ابعت التهنئة",
    title: (first: string, second: string) => `تهنئة لـ ${first} و${second}`,
  },
} as const;

const MAX = 500;

// No emoji or special symbols in the message: some WhatsApp apps show
// them as "�" when the text arrives through a wa.me link.

type GuestbookProps = {
  whatsapp: string;
  couple: { first: string; second: string };
  lang: Lang;
};

/** Name + wishes form that opens WhatsApp with the message filled in. */
export default function Guestbook({ whatsapp, couple, lang }: GuestbookProps) {
  const t = COPY[lang];
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const wish = message.trim();
    if (!wish) return;
    const signature = name.trim() ? `\n\n- ${name.trim()}` : "";
    const text = `${t.title(couple.first, couple.second)}\n\n${wish}${signature}`;
    window.open(whatsappUrl(whatsapp, text), "_blank", "noopener,noreferrer");
  }

  return (
    <form className={styles.guestbook} onSubmit={onSubmit}>
      <h2 className={styles.heading}>{t.heading}</h2>
      <p className={styles.guestbookIntro}>{t.intro}</p>

      <label className={styles.field}>
        <span className={styles.fieldLabel}>{t.name}</span>
        <input
          className={styles.input}
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={60}
          autoComplete="name"
        />
      </label>

      <label className={styles.field}>
        <span className={styles.fieldLabel}>{t.message}</span>
        <textarea
          className={`${styles.input} ${styles.textarea}`}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder={t.placeholder}
          maxLength={MAX}
          rows={4}
          required
        />
        <span className={styles.counter}>
          {message.length}/{MAX}
        </span>
      </label>

      <button type="submit" className={styles.pill} disabled={!message.trim()}>
        <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.pillIcon}>
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 13.6c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7a11.4 11.4 0 0 1-4.5-4c-.4-.5-1-1.6-1-2.6s.6-1.6.8-1.8c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.4Z" />
        </svg>
        {t.send}
      </button>
    </form>
  );
}
