import type { ReactNode } from "react";
import { getLang } from "@/lib/i18n-server";
import { moonlitFontClasses, moonlitFontStyle } from "./fonts";
import theme from "./theme.module.css";

export default async function MoonlitGateLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div
      className={`${moonlitFontClasses} ${theme.theme} min-h-full`}
      style={moonlitFontStyle(await getLang())}
    >
      {children}
    </div>
  );
}
