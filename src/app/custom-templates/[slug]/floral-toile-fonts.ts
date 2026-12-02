import { Italiana, Noto_Serif, Pinyon_Script } from "next/font/google";
import { arabicFontStyle } from "@/app/fonts-ar";
import type { Lang } from "@/lib/i18n";

/** Floral Toile fonts: thin didone names, bold serif headings, script "&". */
const display = Italiana({
  variable: "--font-toile-display",
  subsets: ["latin"],
  display: "swap",
  weight: "400",
});

const text = Noto_Serif({
  variable: "--font-toile-text",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "600", "700"],
});

const script = Pinyon_Script({
  variable: "--font-toile-script",
  subsets: ["latin"],
  display: "swap",
  weight: "400",
});

export const floralToileFontClasses = `${display.variable} ${text.variable} ${script.variable}`;

export function floralToileFontStyle(lang: Lang) {
  // Arabic names read best in Ruqaa; body text in Almarai.
  return arabicFontStyle(lang, {
    "--font-toile-display": ["script", display],
    "--font-toile-text": ["serif", text],
    "--font-toile-script": ["script", script],
  });
}
