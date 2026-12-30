import type { ReactNode } from "react";
import {
  heritageFontClasses,
  heritageFontStyle,
} from "@/app/templates/heritage-script/fonts";
import { getCouple } from "@/data/custom-couples/couples";
import { dirOf } from "@/lib/i18n";
import { floralToileFontClasses, floralToileFontStyle } from "./floral-toile-fonts";
import { laceGardenFontClasses, laceGardenFontStyle } from "@/app/templates/lace-garden/fonts";

/**
 * Custom couple invitations use the couple's own language and their design's
 * fonts, whatever language the visitor last picked on the main site.
 */
export default async function CustomTemplateLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const couple = getCouple(slug);
  const lang = couple?.invitation.lang ?? "ar";
  const fonts =
    couple?.template === "floral-toile"
      ? { className: floralToileFontClasses, style: floralToileFontStyle(lang) }
      : couple?.template === "lace-garden"
        ? { className: laceGardenFontClasses, style: laceGardenFontStyle(lang) }
        : { className: heritageFontClasses, style: heritageFontStyle(lang) };

  return (
    <div
      lang={lang}
      dir={dirOf(lang)}
      className={`${fonts.className} min-h-full`}
      style={fonts.style}
    >
      {children}
    </div>
  );
}
