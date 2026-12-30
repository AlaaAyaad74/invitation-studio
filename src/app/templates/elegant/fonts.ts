import { Bodoni_Moda, Pinyon_Script } from "next/font/google";
import { arabicFontStyle } from "@/app/fonts-ar";
import type { Lang } from "@/lib/i18n";

const bodoni = Bodoni_Moda({
  variable: "--font-bodoni-family",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const pinyon = Pinyon_Script({
  variable: "--font-pinyon-family",
  subsets: ["latin"],
  display: "swap",
  weight: "400",
});

export const elegantFontClasses = `${bodoni.variable} ${pinyon.variable}`;

export function elegantFontStyle(lang: Lang) {
  return arabicFontStyle(lang, {
    "--font-bodoni-family": ["serif", bodoni],
    "--font-pinyon-family": ["script", pinyon],
  });
}
