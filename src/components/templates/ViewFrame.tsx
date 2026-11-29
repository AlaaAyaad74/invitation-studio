import type { CSSProperties, ReactNode } from "react";
import { LangProvider } from "@/components/i18n/LangProvider";
import { dirOf, type Lang } from "@/lib/i18n";

/**
 * Wraps one invitation in its own language, direction and fonts, so a
 * couple's Arabic page stays Arabic whatever the visitor picked on the site.
 */
export default function ViewFrame({
  lang,
  className,
  style,
  children,
}: {
  lang: Lang;
  className: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <LangProvider lang={lang}>
      <div lang={lang} dir={dirOf(lang)} className={`${className} min-h-full`} style={style}>
        {children}
      </div>
    </LangProvider>
  );
}
