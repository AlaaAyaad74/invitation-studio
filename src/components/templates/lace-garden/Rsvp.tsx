"use client";

import { useState, type FormEvent } from "react";
import type { Lang } from "@/lib/i18n";
import { whatsappUrl } from "@/lib/whatsapp";
import styles from "./LaceGarden.module.css";

const COPY = {
  en: {
    name: "Name",
    coming: "Are you coming?",
    yes: "Absolutely",
    no: "Sorry, wishing you the best",
    message: "A message to the bride",
    send: "Send",
    note: "Your answer opens in WhatsApp, ready to send.",
    heading: (title: string) => `RSVP: ${title}`,
    nameLine: "Name",
    answerLine: "Attending",
    messageLine: "Message",
  },
  ar: {
    name: "الاسم",
    coming: "هتحضري؟",
    yes: "أكيد",
    no: "للأسف مش هقدر، بتمنالك كل الخير",
    message: "رسالة للعروسة",
    send: "إرسال",
    note: "ردك هيفتح على واتساب جاهز للإرسال.",
    heading: (title: string) => `تأكيد الحضور: ${title}`,
    nameLine: "الاسم",
    answerLine: "الحضور",
    messageLine: "الرسالة",
  },
} as const;

type RsvpProps = {
  whatsapp: string;
  /** Event name used in the WhatsApp message, e.g. "Rema's Bridal Shower". */
  title: string;
  lang: Lang;
  /** Label above the message box; defaults to "A message to the bride". */
  messageLabel?: string;
};

// No emoji or special symbols in the message: some WhatsApp apps show
// them as "�" when the text arrives through a wa.me link.

/** Name, yes/no and a message, sent as one WhatsApp message. */
export default function Rsvp({ whatsapp, title, lang, messageLabel }: RsvpProps) {
  const t = COPY[lang];
  const [name, setName] = useState("");
  const [answer, setAnswer] = useState<"yes" | "no" | null>(null);
  const [message, setMessage] = useState("");

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || !answer) return;
    const lines = [
      t.heading(title),
      "",
      `${t.nameLine}: ${name.trim()}`,
      `${t.answerLine}: ${answer === "yes" ? t.yes : t.no}`,
    ];
    if (message.trim()) lines.push("", `${t.messageLine}: ${message.trim()}`);
    window.open(whatsappUrl(whatsapp, lines.join("\n")), "_blank", "noopener,noreferrer");
  }

  return (
    <form className={styles.rsvp} onSubmit={onSubmit}>
      <label className={styles.rsvpField}>
        <span className={styles.rsvpLabel}>{t.name}</span>
        <input
          className={styles.rsvpInput}
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={60}
          autoComplete="name"
          required
        />
      </label>

      <fieldset className={styles.rsvpField}>
        <legend className={styles.rsvpLabel}>{t.coming}</legend>
        <div className={styles.rsvpChoices}>
          {(["yes", "no"] as const).map((value) => (
            <label key={value} className={styles.rsvpChoice}>
              <input
                type="radio"
                name="coming"
                value={value}
                checked={answer === value}
                onChange={() => setAnswer(value)}
                required
              />
              <span>{t[value]}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className={styles.rsvpField}>
        <span className={styles.rsvpLabel}>{messageLabel ?? t.message}</span>
        <input
          className={styles.rsvpInput}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          maxLength={400}
        />
      </label>

      <button type="submit" className={styles.rsvpSend} disabled={!name.trim() || !answer}>
        {t.send}
      </button>
      <p className={styles.rsvpNote}>{t.note}</p>
    </form>
  );
}
