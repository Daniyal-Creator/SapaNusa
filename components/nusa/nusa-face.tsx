import { getFaceBackground, type NusaFaceMood, type NusaOutfit } from "./rigs";

type NusaFaceProps = {
  outfit: NusaOutfit;
  mood: NusaFaceMood;
  /** Wajib berisi ukuran, misalnya "size-9". */
  className: string;
};

// Potongan wajah Nusa yang diam, untuk tempat kecil seperti baris daftar.
export function NusaFace({ outfit, mood, className }: NusaFaceProps) {
  return (
    <span
      aria-hidden="true"
      className={`block shrink-0 rounded-full bg-no-repeat ${className}`}
      style={getFaceBackground(outfit, mood)}
    />
  );
}
