import { Cormorant_Garamond, Jost, Parisienne } from "next/font/google";
import { arabicFontStyle } from "@/app/fonts-ar";
import type { Lang } from "@/lib/i18n";

const script = Parisienne({
  variable: "--font-db-script",
  subsets: ["latin"],
  display: "swap",
  weight: "400",
});

const serif = Cormorant_Garamond({
  variable: "--font-db-serif",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const sans = Jost({
  variable: "--font-db-sans",
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500"],
});

export const desertBloomFontClasses = `${script.variable} ${serif.variable} ${sans.variable}`;

export function desertBloomFontStyle(lang: Lang) {
  return arabicFontStyle(lang, {
    "--font-db-script": ["script", script],
    "--font-db-serif": ["serif", serif],
    "--font-db-sans": ["sans", sans],
  });
}
