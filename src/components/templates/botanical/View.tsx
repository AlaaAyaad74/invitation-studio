import { preload } from "react-dom";
import { alexBrush } from "@/app/fonts-alex";
import type { GuestBranding } from "@/components/templates/StudioCredit";
import TemplateShell from "@/components/templates/TemplateShell";
import ViewFrame from "@/components/templates/ViewFrame";
import Invitation from "@/components/templates/botanical/Invitation";
import type { BotanicalContent } from "@/data/botanical";

export default function BotanicalView({
  data,
  guest,
}: {
  data: BotanicalContent;
  guest?: GuestBranding;
}) {
  preload("/botanical/Botanical.mp4", { as: "video" });
  const lang = data.lang ?? "en";

  return (
    <ViewFrame lang={lang} className={alexBrush.variable}>
      <TemplateShell
        coverSrc="/templates/botanical.webp"
        coverAlt={lang === "ar" ? "تصميم دعوة بحيرة البجع" : "Botanical invitation template"}
        stageBackground="bg-[#fff]"
      >
        <Invitation data={data} guestBranding={guest} />
      </TemplateShell>
    </ViewFrame>
  );
}
