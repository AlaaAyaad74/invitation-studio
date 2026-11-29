import MusicPlayer from "@/components/templates/MusicPlayer";
import type { GuestBranding } from "@/components/templates/StudioCredit";
import type { DesertBloomInvitation } from "@/data/desert-bloom";
import Countdown from "./Countdown";
import Details from "./Details";
import Footer from "./Footer";
import Gallery from "./Gallery";
import Petals from "./Petals";
import Rsvp from "./Rsvp";
import ScratchReveal from "./ScratchReveal";
import Timeline from "./Timeline";
import VideoCover from "./VideoCover";
import Welcome from "./Welcome";

export default function Invitation({
  data,
  guest,
}: {
  data: DesertBloomInvitation;
  /** Only on a couple's live invitation. */
  guest?: GuestBranding;
}) {
  return (
    <div className="relative bg-(--bg) font-[family-name:var(--font-db-serif),Georgia,serif] text-(--text)">
      {/* Remount per video so a language switch starts the new film fresh. */}
      <VideoCover key={data.hero.video} data={data} />

      <Welcome data={data} />

      <ScratchReveal data={data} />
      <Countdown data={data} />

      <Timeline data={data} />

      <Details data={data} />

      <Gallery data={data} />

      <Rsvp data={data} />

      <Footer guest={guest} />

      <Petals />
      <MusicPlayer src={data.music} />
    </div>
  );
}
