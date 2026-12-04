import type { Lang } from "@/lib/i18n";
import { formatPrice, type prices } from "@/lib/contact";

type PriceTagProps = {
  item: keyof typeof prices;
  lang: Lang;
  /** Classes for the price. */
  className?: string;
};

/** One item's price, e.g. "300 EGP". */
export default function PriceTag({ item, lang, className }: PriceTagProps) {
  return <span className={className}>{formatPrice(item, lang)}</span>;
}
