import { Cormorant_Garamond, Jost, Pinyon_Script } from "next/font/google";
import { arabicFontStyle } from "@/app/fonts-ar";
import type { Lang } from "@/lib/i18n";

/** Moonlit Gate fonts: a copperplate script, a book serif and airy caps. */
const script = Pinyon_Script({
  variable: "--font-mg-script",
  subsets: ["latin"],
  display: "swap",
  weight: "400",
});

const serif = Cormorant_Garamond({
  variable: "--font-mg-serif",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const sans = Jost({
  variable: "--font-mg-sans",
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500"],
});

export const moonlitFontClasses = `${script.variable} ${serif.variable} ${sans.variable}`;

export function moonlitFontStyle(lang: Lang) {
  return arabicFontStyle(lang, {
    "--font-mg-script": ["script", script],
    "--font-mg-serif": ["serif", serif],
    "--font-mg-sans": ["sans", sans],
  });
}
