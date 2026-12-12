import {
  getLayerSrc,
  NUSA_RIGS,
  type NusaOutfit,
} from "@/components/nusa/rigs";

type NusaAvatarProps = {
  outfit: NusaOutfit;
};

// Lapisan kepala berukuran sama dengan badan penuh, jadi diperbesar dan diletakkan di atas agar kepala mengisi lingkaran.
export function NusaAvatar({ outfit }: NusaAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className="relative block size-24 shrink-0 overflow-hidden rounded-full border-[3px] border-gold bg-surface shadow-button lg:size-32"
    >
      <span
        className="absolute top-[6%] left-1/2 w-[106%] -translate-x-1/2 bg-contain bg-no-repeat"
        style={{
          aspectRatio: NUSA_RIGS[outfit].aspectRatio,
          backgroundImage: `url(${getLayerSrc(outfit, "head")})`,
        }}
      />
    </span>
  );
}
