"use client";

import { useCallback, useState } from "react";
import MusicPlayer from "@/components/templates/MusicPlayer";
import StudioCredit, { type GuestBranding } from "@/components/templates/StudioCredit";
import Countdown from "@/components/templates/moonlit-gate/Countdown";
import { Celebration, Venue } from "@/components/templates/moonlit-gate/Details";
import GateIntro from "@/components/templates/moonlit-gate/GateIntro";
import MoonGallery from "@/components/templates/moonlit-gate/MoonGallery";
import Petals from "@/components/templates/moonlit-gate/Petals";
import Programme from "@/components/templates/moonlit-gate/Programme";
import MoonReveal from "@/components/templates/moonlit-gate/MoonReveal";
import type { MoonlitGateInvitation } from "@/data/moonlit-gate";
import styles from "./Sections.module.css";

type InvitationProps = {
  data: MoonlitGateInvitation;
  /** Couple pages: tracks guest visits and can hide the studio line. */
  guest?: GuestBranding;
  /** Calendar link, when the event differs from the template's. */
  calendarUrl?: string;
};

/**
 * Moonlit Gate: garden gates open onto an eclipsed moon; reveal the full moon for
 * the names, then the countdown, details, the programme and the couple's photos.
 */
export default function Invitation({ data, guest, calendarUrl }: InvitationProps) {
  const [entered, setEntered] = useState(false);
  const onDone = useCallback(() => setEntered(true), []);

  return (
    <div lang={data.lang}>
      <GateIntro data={data} onDone={onDone} />
      <Petals />

      <MoonReveal data={data} ready={entered} />
      <Countdown start={data.start} lang={data.lang} />
      <Celebration data={data} calendarUrl={calendarUrl} />
      <Venue data={data} />
      <Programme data={data} />
      <MoonGallery data={data} />

      <StudioCredit className={styles.credit} guest={guest} lang={data.lang} />
      <MusicPlayer src={data.music} lang={data.lang} />
    </div>
  );
}
