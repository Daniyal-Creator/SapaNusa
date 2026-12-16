import type { CSSProperties } from "react";
import styles from "./coming-soon-nusa.module.css";

const POSE_DIRECTORY = "/nusa/segera-hadir";
// Urutan sambutan: Nusa mendongak dari bukunya, menutup buku, lalu mengajak pengguna lanjut.
const POSES = ["mendongak", "menutup-buku", "mengajak", "yuk-lanjut"] as const;
const POSE_INTERVAL_MS = 650;
const LAST_POSE_INDEX = POSES.length - 1;

type PoseTimingStyle = CSSProperties & Record<`--${string}`, string>;

function poseStyle(pose: string, index: number): PoseTimingStyle {
  return {
    backgroundImage: `url(${POSE_DIRECTORY}/${pose}.webp)`,
    "--show-at": `${index * POSE_INTERVAL_MS}ms`,
    "--visible-for": `${POSE_INTERVAL_MS}ms`,
  };
}

// Pose terakhir berkedip sesekali; tanpa animasi (reduced motion) hanya pose terakhir yang tampil.
export function ComingSoonNusa() {
  return (
    <div aria-hidden="true" className={styles.stage}>
      {POSES.map((pose, index) =>
        index === LAST_POSE_INDEX ? (
          <span
            key={pose}
            className={`${styles.pose} ${styles.lastPose}`}
            style={poseStyle(pose, index)}
          >
            <span
              className={`${styles.pose} ${styles.blink}`}
              style={{
                backgroundImage: `url(${POSE_DIRECTORY}/${pose}-blink.webp)`,
              }}
            />
          </span>
        ) : (
          <span
            key={pose}
            className={`${styles.pose} ${styles.passingPose}`}
            style={poseStyle(pose, index)}
          />
        ),
      )}
    </div>
  );
}
