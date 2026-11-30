import type { Lang } from "@/lib/i18n";
import { contactCopy, formatOriginalPrice, formatPrice, type prices } from "@/lib/contact";

type PriceTagProps = {
  item: keyof typeof prices;
  lang: Lang;
  /** Classes for the sale price. */
  className?: string;
  /** Classes for the struck-through list price. */
  wasClassName?: string;
};

/**
 * The list price struck through, then the sale price. Screen readers hear
 * "Was 300 EGP, now 150 EGP".
 */
export default function PriceTag({ item, lang, className, wasClassName }: PriceTagProps) {
  const copy = contactCopy[lang];
  return (
    <>
      <s className={`text-[0.75em] opacity-60 decoration-rose/80 decoration-[1.5px] ${wasClassName ?? ""}`}>
        <span className="sr-only">{copy.was} </span>
        {formatOriginalPrice(item, lang)}
      </s>{" "}
      <span className={className}>
        <span className="sr-only">{copy.now} </span>
        {formatPrice(item, lang)}
      </span>
    </>
  );
}
