import type { CSSProperties } from "react";
import styles from "./pose-sequence.module.css";
import { getLayerSrc, type NusaOutfit, type RigLayerName } from "./rigs";

export type PoseFrame<Pose extends RigLayerName> = {
  pose: Pose;
  showAtMs: number;
};

type FrameTimingStyle = CSSProperties & Record<`--${string}`, string>;

function getFrameTimingStyle<Pose extends RigLayerName>(
  frames: PoseFrame<Pose>[],
  index: number,
  fadeInMs: number,
): FrameTimingStyle {
  const nextFrame = frames[index + 1];

  return {
    // Pose pertama langsung tampil agar tidak berkedip saat menggantikan Nusa biasa.
    "--fade-in-ms": `${index === 0 ? 0 : fadeInMs}ms`,
    "--show-at-ms": `${frames[index].showAtMs}ms`,
    // Pose disembunyikan setelah pose berikutnya utuh; pose terakhir bertahan.
    ...(nextFrame && { "--hide-at-ms": `${nextFrame.showAtMs + fadeInMs}ms` }),
  };
}

type PoseSequenceProps<Pose extends RigLayerName> = {
  outfit: NusaOutfit;
  frames: PoseFrame<Pose>[];
  fadeInMs: number;
};

/** Memutar ilustrasi pose satu per satu sekali jalan, berhenti di pose terakhir. */
export function PoseSequence<Pose extends RigLayerName>({
  outfit,
  frames,
  fadeInMs,
}: PoseSequenceProps<Pose>) {
  const lastIndex = frames.length - 1;

  return frames.map(({ pose, showAtMs }, index) => (
    <span
      key={`${pose}-${showAtMs}`}
      className={index < lastIndex ? styles.replacedFrame : styles.frame}
      style={{
        ...getFrameTimingStyle(frames, index, fadeInMs),
        backgroundImage: `url(${getLayerSrc(outfit, pose)})`,
      }}
    />
  ));
}
