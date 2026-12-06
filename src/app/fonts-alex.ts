import { Alex_Brush } from "next/font/google";

/** Script face for Botanical + Heritage only — keep it out of the root layout. */
export const alexBrush = Alex_Brush({
  variable: "--font-alex-brush",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  preload: false,
});
