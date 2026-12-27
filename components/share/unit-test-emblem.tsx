import {
  getUnitTestMedalId,
  getUnitTestMedalImage,
} from "@/lib/achievement/unit-test-medals";
import { UI_TEXT } from "@/lib/ui-text";
import { MedalImage } from "./medal-image";

type UnitTestEmblemProps = {
  unitOrder: number;
  unitTitle: string;
  learnerName?: string;
  isLarge?: boolean;
  className?: string;
};

/** Medali bergambar tema unit; nomor unitnya ditulis di pita agar satu gambar cocok untuk urutan mana pun. */
export function UnitTestEmblem({
  unitOrder,
  unitTitle,
  learnerName,
  isLarge,
  className,
}: UnitTestEmblemProps) {
  return (
    <MedalImage
      src={getUnitTestMedalImage(getUnitTestMedalId(unitTitle))}
      learnerName={learnerName}
      isLarge={isLarge}
      className={className}
    >
      <text
        x="320"
        y="552"
        textAnchor="middle"
        className="fill-page font-heading text-[50px] font-extrabold tracking-[0.08em]"
      >
        {UI_TEXT.achievement.unitEmblemLabel(unitOrder)}
      </text>
    </MedalImage>
  );
}
