import { Cormorant_Garamond, Italiana, Outfit, Pinyon_Script } from "next/font/google";
import { arabicFontStyle } from "@/app/fonts-ar";
import type { Lang } from "@/lib/i18n";

const italiana = Italiana({
  variable: "--font-minimal-display",
  subsets: ["latin"],
  display: "swap",
  weight: "400",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-minimal-serif",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
});

const pinyon = Pinyon_Script({
  variable: "--font-minimal-script",
  subsets: ["latin"],
  display: "swap",
  weight: "400",
});

const outfit = Outfit({
  variable: "--font-minimal-sans",
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

export const coastalFontClasses = `${italiana.variable} ${cormorant.variable} ${outfit.variable} ${pinyon.variable}`;

export function coastalFontStyle(lang: Lang) {
  return arabicFontStyle(lang, {
    "--font-minimal-display": ["caps", italiana],
    "--font-minimal-serif": ["serif", cormorant],
    "--font-minimal-script": ["script", pinyon],
    "--font-minimal-sans": ["sans", outfit],
  });
}
