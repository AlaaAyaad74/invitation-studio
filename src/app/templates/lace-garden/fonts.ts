import localFont from "next/font/local";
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

/** Light Arabic for body copy and the short hint. Calligraphy stays on the names. */
const arabicText = Tajawal({
  variable: "--font-lace-arabic-text",
  subsets: ["arabic"],
  display: "swap",
  weight: ["300", "400"],
  adjustFontFallback: false,
  preload: false,
});

/**
 * Khat-e-Sulas (thuluth). Arabic titles and short Arabic lines.
 * One weight, so callers must ask for 400 or the browser fakes a lighter cut.
 */
const khatSulas = localFont({
  src: "./khat-e-sulas.ttf",
  variable: "--font-lace-arabic",
  display: "swap",
  weight: "400",
  adjustFontFallback: false,
  preload: false,
});

export const laceGardenFontClasses = `${script.variable} ${display.variable} ${text.variable} ${arabicText.variable} ${khatSulas.variable}`;

/** Family name only, so digits and Latin letters fall through to the Latin font. */
function arabicOnly(font: { style: { fontFamily: string } }) {
  return font.style.fontFamily.split(",")[0].trim();
}

export function laceGardenFontStyle(lang: Lang) {
  const style = arabicFontStyle(lang, {
    "--font-lace-script": ["script", script],
    "--font-lace-display": ["caps", display],
    "--font-lace-text": ["sans", text],
  });
  if (!style) return undefined;
  const khat = arabicOnly(khatSulas);
  return {
    ...style,
    "--font-lace-script": `${khat}, ${script.style.fontFamily}`,
    "--font-lace-display": `${khat}, ${display.style.fontFamily}`,
    "--font-lace-text": `${arabicOnly(arabicText)}, ${text.style.fontFamily}`,
  };
}
