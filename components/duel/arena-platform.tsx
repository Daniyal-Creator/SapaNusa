import Image from "next/image";
import { ARENA_NAME_BOARD_SIZE, ARENA_STONE } from "@/lib/game/arena-stone";

const BLANK_NAME_BOARD_SRC = "/duel/arena/papan-kosong.webp";
const STONE_IMAGE_SIZES = "21rem";
const NAME_BOARD_IMAGE_SIZES = "13rem";

type ArenaPlatformProps = {
  side: "left" | "right";
  name: string;
};

// Alas batu di bawah maskot arena desktop. Margin atasnya negatif (sudah termasuk gap panel 0.75rem) supaya kaki maskot berdiri di permukaan batu,
// bukan di tepi atas gambarnya. Hiasan saja: nama yang sama sudah dibacakan dari kartu HP.
export function ArenaPlatform({ side, name }: ArenaPlatformProps) {
  return (
    <div
      aria-hidden="true"
      className="relative -z-20 -mx-[15%] mt-[calc(-28%-0.75rem)] hidden w-[130%] lg:block"
    >
      <Image
        src={ARENA_STONE[side]}
        alt=""
        width={ARENA_STONE.width}
        height={ARENA_STONE.height}
        sizes={STONE_IMAGE_SIZES}
        className="h-auto w-full"
      />
      <div className="absolute bottom-0 left-1/2 w-[62%] -translate-x-1/2">
        <Image
          src={BLANK_NAME_BOARD_SRC}
          alt=""
          width={ARENA_NAME_BOARD_SIZE.width}
          height={ARENA_NAME_BOARD_SIZE.height}
          sizes={NAME_BOARD_IMAGE_SIZES}
          className="h-auto w-full"
        />
        <span className="absolute inset-0 grid place-items-center px-[14%]">
          <span className="max-w-full truncate font-heading text-base leading-tight font-extrabold text-heading xl:text-lg">
            {name}
          </span>
        </span>
      </div>
    </div>
  );
}
