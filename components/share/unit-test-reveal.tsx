import { HaloRays } from "@/components/ui/svg-motifs";
import type { UnitTestSummary } from "@/lib/achievement/achievements";
import { UnitTestEmblem } from "./unit-test-emblem";
import styles from "./unit-test-reveal.module.css";

type UnitTestRevealProps = UnitTestSummary & {
  learnerName: string;
};

/** Medali Tes Unit di layar hasil: melompat masuk lalu mengambang pelan di depan sinar yang berputar. */
export function UnitTestReveal({
  unitOrder,
  unitTitle,
  learnerName,
}: UnitTestRevealProps) {
  return (
    <div className="relative w-52">
      <svg
        viewBox="0 0 200 200"
        aria-hidden="true"
        className={`absolute inset-0 size-full ${styles.rays}`}
      >
        <HaloRays
          centerX={100}
          centerY={100}
          innerRadius={80}
          outerRadius={98}
          count={24}
          strokeWidth={3}
          className="stroke-gold"
        />
      </svg>
      <div className={`relative ${styles.medal}`}>
        <UnitTestEmblem
          unitOrder={unitOrder}
          unitTitle={unitTitle}
          learnerName={learnerName}
        />
      </div>
    </div>
  );
}
