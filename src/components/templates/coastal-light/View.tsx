import { coastalFontClasses, coastalFontStyle } from "@/app/templates/coastal-light/fonts";
import type { GuestBranding } from "@/components/templates/StudioCredit";
import TemplateShell from "@/components/templates/TemplateShell";
import ViewFrame from "@/components/templates/ViewFrame";
import Invitation from "@/components/templates/coastal-light/Invitation";
import type { CoastalLightInvitation } from "@/data/coastal-light";

export default function CoastalLightView({
  data,
  guest,
}: {
  data: CoastalLightInvitation;
  guest?: GuestBranding;
}) {
  // No head preload for the cover video: the <video> element loads it itself,
  // after fonts, scripts and the poster instead of ahead of them.
  return (
    <ViewFrame lang={data.lang} className={coastalFontClasses} style={coastalFontStyle(data.lang)}>
      <TemplateShell
        coverSrc="/templates/coastal-light.webp"
        coverAlt={data.lang === "ar" ? "تصميم دعوة الظرف الأبيض" : "Coastal Light invitation template"}
        stageBackground="bg-[#fffbfa]"
        veilPassThrough
      >
        <Invitation data={data} guest={guest} />
      </TemplateShell>
    </ViewFrame>
  );
}
