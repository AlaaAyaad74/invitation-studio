import { Italiana, Mea_Culpa, Tajawal, Tenor_Sans } from "next/font/google";
import { arabicFontStyle } from "@/app/fonts-ar";
import type { Lang } from "@/lib/i18n";

/** Lace Garden fonts: copperplate titles, thin caps, small caps labels. */
const script = Mea_Culpa({
  variable: "--font-lace-script",
  subsets: ["latin"],
  display: "swap",
  weight: "400",
});

const display = Italiana({
  variable: "--font-lace-display",
  subsets: ["latin"],
  display: "swap",
  weight: "400",
});

const text = Tenor_Sans({
  variable: "--font-lace-text",
  subsets: ["latin"],
  display: "swap",
  weight: "400",
});

/** Arabic lines on an English page (the envelope hint, countdown labels). */
const arabic = Tajawal({
  variable: "--font-lace-arabic",
  subsets: ["arabic"],
  display: "swap",
  weight: ["400", "500"],
});

export const laceGardenFontClasses = `${script.variable} ${display.variable} ${text.variable} ${arabic.variable}`;

export function laceGardenFontStyle(lang: Lang) {
  return arabicFontStyle(lang, {
    "--font-lace-script": ["script", script],
    "--font-lace-display": ["caps", display],
    "--font-lace-text": ["sans", text],
  });
}
