import type { ReactNode } from "react";
import {
  heritageFontClasses,
  heritageFontStyle,
} from "@/app/templates/heritage-script/fonts";
import { getCouple } from "@/data/custom-couples/couples";
import { dirOf } from "@/lib/i18n";
import { floralToileFontClasses, floralToileFontStyle } from "./floral-toile-fonts";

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
  const toile = couple?.template === "floral-toile";

  return (
    <div
      lang={lang}
      dir={dirOf(lang)}
      className={`${toile ? floralToileFontClasses : heritageFontClasses} min-h-full`}
      style={toile ? floralToileFontStyle(lang) : heritageFontStyle(lang)}
    >
      {children}
    </div>
  );
}
