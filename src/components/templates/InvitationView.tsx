import type { GuestBranding } from "@/components/templates/StudioCredit";
import BotanicalView from "@/components/templates/botanical/View";
import CoastalLightView from "@/components/templates/coastal-light/View";
import DesertBloomView from "@/components/templates/desert-bloom/View";
import ElegantView from "@/components/templates/elegant/View";
import HeritageScriptView from "@/components/templates/heritage-script/View";
import type { BuiltInvitation } from "@/lib/invites/build";

/** Renders a built invitation with its template's page. */
export default function InvitationView({
  built,
  guest,
  calendarUrl,
}: {
  built: BuiltInvitation;
  guest?: GuestBranding;
  calendarUrl?: string;
}) {
  switch (built.template) {
    case "botanical":
      return <BotanicalView data={built.data} guest={guest} />;
    case "elegant":
      return <ElegantView data={built.data} guest={guest} />;
    case "coastal-light":
      return <CoastalLightView data={built.data} guest={guest} />;
    case "desert-bloom":
      return <DesertBloomView data={built.data} guest={guest} />;
    case "heritage-script":
      return (
        <HeritageScriptView
          data={built.data}
          copy={built.copy}
          guest={guest}
          calendarUrl={calendarUrl}
        />
      );
  }
}
