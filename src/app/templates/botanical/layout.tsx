import type { ReactNode } from "react";
import { alexBrush } from "@/app/fonts-alex";

export default function BotanicalLayout({ children }: { children: ReactNode }) {
  return <div className={`${alexBrush.variable} min-h-full`}>{children}</div>;
}
