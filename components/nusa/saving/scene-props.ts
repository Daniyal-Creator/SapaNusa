import type { LanguageCode } from "@/lib/languages";
import type { BodyPosture } from "@/lib/saving-scene/scene-script";

const PROP_FOLDER = "/animations/nusa/saving";

/** Gambar benda, dikunci dengan namanya. */
export type PropImages = Readonly<Record<string, HTMLImageElement>>;

export type SceneProps<Posture extends BodyPosture> = {
  /** Nama gambar benda yang harus dimuat sebelum adegan tampil. */
  imageNames: (languageCode: LanguageCode) => readonly string[];
  /** Lengan selalu di depan benda, misalnya di atas meja; selain itu hanya saat menyilang badan. */
  isArmAlwaysInFront: boolean;
  /** Benda di depan badan tetapi di belakang lengan Nusa. */
  paintBehindArms: PropPainter<Posture>;
  /** Benda yang dipegang: di depan lengan baju, di belakang telapak. */
  paintInHands: PropPainter<Posture>;
};

type PropPainter<Posture> = (
  context: CanvasRenderingContext2D,
  posture: Posture,
  images: PropImages,
  clockMs: number,
) => void;

export function getPropSrc(name: string): string {
  return `${PROP_FOLDER}/${name}.svg`;
}
