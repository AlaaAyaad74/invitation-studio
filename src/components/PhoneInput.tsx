"use client";

import {
  AE, AU, BH, CA, DE, DZ, EG, FR, GB, IQ, IT, JO, KW, LB, LY, MA, NL, OM, PS, QA, SA, SD, SY, TN, TR, US, YE,
} from "country-flag-icons/react/3x2";
import { useEffect, useId, useRef, useState } from "react";
import { LuChevronDown } from "react-icons/lu";
import type { Lang } from "@/lib/i18n";

type Country = {
  iso: string;
  dial: string;
  ar: string;
  en: string;
  Flag: typeof EG;
};

/** Egypt first (the default), then the Arab world, then common expat countries. */
const COUNTRIES: Country[] = [
  { iso: "EG", dial: "20", ar: "مصر", en: "Egypt", Flag: EG },
  { iso: "SA", dial: "966", ar: "السعودية", en: "Saudi Arabia", Flag: SA },
  { iso: "AE", dial: "971", ar: "الإمارات", en: "UAE", Flag: AE },
  { iso: "KW", dial: "965", ar: "الكويت", en: "Kuwait", Flag: KW },
  { iso: "QA", dial: "974", ar: "قطر", en: "Qatar", Flag: QA },
  { iso: "BH", dial: "973", ar: "البحرين", en: "Bahrain", Flag: BH },
  { iso: "OM", dial: "968", ar: "عمان", en: "Oman", Flag: OM },
  { iso: "JO", dial: "962", ar: "الأردن", en: "Jordan", Flag: JO },
  { iso: "LB", dial: "961", ar: "لبنان", en: "Lebanon", Flag: LB },
  { iso: "PS", dial: "970", ar: "فلسطين", en: "Palestine", Flag: PS },
  { iso: "SY", dial: "963", ar: "سوريا", en: "Syria", Flag: SY },
  { iso: "IQ", dial: "964", ar: "العراق", en: "Iraq", Flag: IQ },
  { iso: "YE", dial: "967", ar: "اليمن", en: "Yemen", Flag: YE },
  { iso: "LY", dial: "218", ar: "ليبيا", en: "Libya", Flag: LY },
  { iso: "SD", dial: "249", ar: "السودان", en: "Sudan", Flag: SD },
  { iso: "TN", dial: "216", ar: "تونس", en: "Tunisia", Flag: TN },
  { iso: "DZ", dial: "213", ar: "الجزائر", en: "Algeria", Flag: DZ },
  { iso: "MA", dial: "212", ar: "المغرب", en: "Morocco", Flag: MA },
  { iso: "TR", dial: "90", ar: "تركيا", en: "Turkey", Flag: TR },
  { iso: "GB", dial: "44", ar: "بريطانيا", en: "United Kingdom", Flag: GB },
  { iso: "DE", dial: "49", ar: "ألمانيا", en: "Germany", Flag: DE },
  { iso: "FR", dial: "33", ar: "فرنسا", en: "France", Flag: FR },
  { iso: "IT", dial: "39", ar: "إيطاليا", en: "Italy", Flag: IT },
  { iso: "NL", dial: "31", ar: "هولندا", en: "Netherlands", Flag: NL },
  { iso: "US", dial: "1", ar: "أمريكا", en: "United States", Flag: US },
  { iso: "CA", dial: "1", ar: "كندا", en: "Canada", Flag: CA },
  { iso: "AU", dial: "61", ar: "أستراليا", en: "Australia", Flag: AU },
];

/** Country whose code starts the stored number; longest code wins, Egypt if none. */
function countryOf(value: string): Country {
  const match = COUNTRIES.filter((c) => value.startsWith(c.dial)).sort((a, b) => b.dial.length - a.dial.length)[0];
  return match ?? COUNTRIES[0];
}

type Props = {
  /** Digits only, country code first, e.g. 201001234567. */
  value: string;
  onChange: (value: string) => void;
  lang: Lang;
  invalid?: boolean;
  inputClassName: string;
  autoComplete?: string;
  placeholder?: string;
};

/**
 * Country picker (flag + code, Egypt by default) beside a local-number input.
 * Stores one string of digits, so the server schema stays unchanged.
 */
export default function PhoneInput({ value, onChange, lang, invalid, inputClassName, autoComplete, placeholder }: Props) {
  const [country, setCountry] = useState<Country>(() => (value ? countryOf(value) : COUNTRIES[0]));
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const listId = useId();

  const local = value.startsWith(country.dial) ? value.slice(country.dial.length) : value;

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  /** Keeps digits, drops the trunk 0 (010… becomes 10…), and adds the code. */
  function emit(next: Country, digits: string) {
    const clean = digits.replace(/\D/g, "").replace(/^0+/, "");
    onChange(clean ? next.dial + clean : "");
  }

  function pick(next: Country) {
    setCountry(next);
    emit(next, local);
    setOpen(false);
    setQuery("");
  }

  const q = query.trim().toLowerCase().replace(/^\+/, "");
  const shown = q
    ? COUNTRIES.filter((c) => c.ar.includes(q) || c.en.toLowerCase().includes(q) || c.dial.startsWith(q))
    : COUNTRIES;
  const Flag = country.Flag;
  const errorRing = invalid ? "border-red-500 focus:border-red-500 focus:ring-red-500/25" : "";

  return (
    <div ref={box} dir="ltr" className="relative mt-1.5 flex gap-2">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={lang === "ar" ? `كود الدولة: ${country.ar} +${country.dial}` : `Country code: ${country.en} +${country.dial}`}
        onClick={() => setOpen((v) => !v)}
        className={`${inputClassName.split(" ").filter((c) => c !== "w-full").join(" ")} mt-0 flex w-auto shrink-0 items-center gap-2 px-3 ${errorRing}`}
      >
        <Flag aria-hidden className="h-4 w-6 rounded-[2px] shadow-sm" />
        <span className="tabular-nums">+{country.dial}</span>
        <LuChevronDown aria-hidden className={`size-4 text-ink-muted transition ${open ? "rotate-180" : ""}`} />
      </button>

      <input
        type="tel"
        inputMode="tel"
        autoComplete={autoComplete}
        placeholder={placeholder ?? (country.iso === "EG" ? "1001234567" : "")}
        className={`${inputClassName} mt-0 min-w-0 flex-1 ${errorRing}`}
        value={local}
        onChange={(event) => emit(country, event.target.value)}
        aria-invalid={invalid}
      />

      {open ? (
        <div className="absolute inset-x-0 top-full z-20 mt-1.5 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-xl">
          <input
            autoFocus
            dir={lang === "ar" ? "rtl" : "ltr"}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={lang === "ar" ? "ابحث عن دولة أو كود…" : "Search country or code…"}
            className="w-full border-b border-ink/10 px-3.5 py-2.5 text-sm outline-none"
          />
          <ul id={listId} role="listbox" className="max-h-64 overflow-y-auto py-1">
            {shown.map((c) => (
              <li key={c.iso} role="option" aria-selected={c.iso === country.iso}>
                <button
                  type="button"
                  onClick={() => pick(c)}
                  className={`flex w-full items-center gap-3 px-3.5 py-2 text-sm text-ink hover:bg-gold/10 ${
                    c.iso === country.iso ? "bg-gold/15 font-medium" : ""
                  }`}
                >
                  <c.Flag aria-hidden className="h-4 w-6 shrink-0 rounded-[2px] shadow-sm" />
                  <span className="flex-1 text-start" dir={lang === "ar" ? "rtl" : "ltr"}>
                    {lang === "ar" ? c.ar : c.en}
                  </span>
                  <span className="tabular-nums text-ink-muted">+{c.dial}</span>
                </button>
              </li>
            ))}
            {!shown.length ? (
              <li className="px-3.5 py-3 text-sm text-ink-muted">{lang === "ar" ? "مفيش نتايج" : "No results"}</li>
            ) : null}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
