import { COMEBACK_POSES, type ComebackStep } from "@/lib/comeback/dialogue";
import styles from "./comeback-nusa.module.css";

// Pose Nusa Sunda yang sama dengan popup "Segera hadir" di onboarding.
const POSE_DIRECTORY = "/nusa/segera-hadir";
const STEP_CLASSES: Record<ComebackStep, string> = {
  "look-up": styles.lookUp,
  "close-book": styles.closeBook,
  invite: styles.invite,
  accompany: styles.accompany,
};

// Semua pose dipasang sejak awal agar gambarnya sudah termuat saat gilirannya tampil.
export function ComebackNusa({ step }: { step: ComebackStep }) {
  return (
    <div aria-hidden="true" className={styles.stage}>
      <div key={step} className={`${styles.motion} ${STEP_CLASSES[step]}`}>
        {Object.entries(COMEBACK_POSES).map(([poseStep, pose]) => (
          <span
            key={pose}
            className={poseStep === step ? styles.activePose : styles.pose}
            style={{ backgroundImage: `url(${POSE_DIRECTORY}/${pose}.webp)` }}
          />
        ))}
        {step === "accompany" && (
          <span
            className={`${styles.activePose} ${styles.blink}`}
            style={{
              backgroundImage: `url(${POSE_DIRECTORY}/${COMEBACK_POSES.accompany}-blink.webp)`,
            }}
          />
        )}
      </div>
    </div>
  );
}
