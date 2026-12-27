import Image from "next/image";
import type { StreakTier } from "@/lib/streak-milestones";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.learn;

// Medali api makin mewah di tiap tonggak: bara padam, api, perunggu, perak, emas, zamrud, lalu ungu bermahkota.
const MEDAL_IMAGE_SIZE = 256;

type BadgeSize = "small" | "medium" | "large" | "share" | "share-small";

const SIZE_CLASSES: Record<BadgeSize, string> = {
  small: "size-8",
  medium: "size-11",
  large: "size-14",
  // Ukuran piksel asli kartu bagikan profil (1080 px lebar).
  share: "size-[88px]",
  "share-small": "size-[48px]",
};

type StreakTierBadgeProps = {
  tier: StreakTier;
  size?: BadgeSize;
};

/** Lencana api Hari Beruntun; tampilannya naik tingkat di tiap tonggak. */
export function StreakTierBadge({
  tier,
  size = "small",
}: StreakTierBadgeProps) {
  const tierName = text.streakTierNames[tier];

  return (
    <Image
      src={`/images/lencana/medali-natural-api-${tier}.webp`}
      alt={text.streakBadgeLabel(tierName)}
      title={tierName}
      width={MEDAL_IMAGE_SIZE}
      height={MEDAL_IMAGE_SIZE}
      className={`shrink-0 object-contain ${SIZE_CLASSES[size]}`}
    />
  );
}
