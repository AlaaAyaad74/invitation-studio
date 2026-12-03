import { Fragment, type CSSProperties } from "react";
import styles from "./LaceGarden.module.css";

const ARABIC = /[؀-ۿ]/;

/**
 * Letters that sharpen out of a blur one by one, in a loose order (each
 * piece gets its delay in `--d`; the CSS decides when they play). Arabic
 * goes word by word, so its letters stay joined.
 */
export default function BlurText({ text, pieceClassName }: { text: string; pieceClassName: string }) {
  const arabic = ARABIC.test(text);
  let index = 0;
  return (
    <>
      <span aria-hidden="true">
        {text.split(/\s+/).map((word, w) => (
          <Fragment key={w}>
            {w > 0 ? " " : null}
            {/* Lines only break between words. */}
            <span className={styles.blurWord}>
              {(arabic ? [word] : Array.from(word)).map((piece) => {
                const i = index++;
                return (
                  <span
                    key={i}
                    className={pieceClassName}
                    // Pseudo-random but stable order: no hydration mismatch.
                    style={{ "--d": `${((i * 7) % 11) * 40}ms` } as CSSProperties}
                  >
                    {piece}
                  </span>
                );
              })}
            </span>
          </Fragment>
        ))}
      </span>
      <span className="sr-only">{text}</span>
    </>
  );
}
