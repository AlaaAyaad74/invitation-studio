import type { ReactNode } from "react";
import { getLang } from "@/lib/i18n-server";
import { laceGardenFontClasses, laceGardenFontStyle } from "./fonts";

export default async function LaceGardenLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${laceGardenFontClasses} min-h-full`} style={laceGardenFontStyle(await getLang())}>
      {children}
    </div>
  );
}
