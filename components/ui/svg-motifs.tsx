// Motif hias berulang untuk dipakai di dalam <svg>; warna diatur lewat className.
import { radialRays, spreadEvenly } from "@/lib/ornament-pattern";

type MotifRowProps = {
  startX: number;
  endX: number;
  count: number;
  className?: string;
};

type TumpalRowProps = MotifRowProps & {
  baseY: number;
  height: number;
  pointsDown?: boolean;
};

/** Deret segitiga tumpal, pola pinggiran khas kain batik dan songket. */
export function TumpalRow({
  startX,
  endX,
  count,
  baseY,
  height,
  pointsDown = false,
  className,
}: TumpalRowProps) {
  const halfWidth = (endX - startX) / count / 2;
  const tipY = pointsDown ? baseY + height : baseY - height;

  return (
    <g className={className}>
      {spreadEvenly(startX, endX, count).map((centerX) => (
        <path
          key={centerX}
          d={`M${centerX - halfWidth} ${baseY} L${centerX} ${tipY} L${centerX + halfWidth} ${baseY} Z`}
        />
      ))}
    </g>
  );
}

type BeadRowProps = MotifRowProps & {
  centerY: number;
  radius: number;
};

/** Deret manik bulat seperti relief ceplok pada lis batu candi. */
export function BeadRow({
  startX,
  endX,
  count,
  centerY,
  radius,
  className,
}: BeadRowProps) {
  return (
    <g className={className}>
      {spreadEvenly(startX, endX, count).map((centerX) => (
        <circle key={centerX} cx={centerX} cy={centerY} r={radius} />
      ))}
    </g>
  );
}

type HaloRaysProps = {
  centerX: number;
  centerY: number;
  innerRadius: number;
  outerRadius: number;
  count: number;
  strokeWidth: number;
  className?: string;
};

/** Sinar cahaya yang memancar dari puncak monumen. */
export function HaloRays({
  centerX,
  centerY,
  innerRadius,
  outerRadius,
  count,
  strokeWidth,
  className,
}: HaloRaysProps) {
  return (
    <g strokeWidth={strokeWidth} strokeLinecap="round" className={className}>
      {radialRays(centerX, centerY, innerRadius, outerRadius, count).map(
        (ray) => (
          <line key={`${ray.x2}-${ray.y2}`} {...ray} />
        ),
      )}
    </g>
  );
}

type FinialBudProps = {
  centerX: number;
  baseY: number;
  className?: string;
};

/** Kuncup antefiks yang berdiri di sudut lis, seperti hiasan sudut candi. */
export function FinialBud({ centerX, baseY, className }: FinialBudProps) {
  return (
    <path
      d={`M${centerX - 4} ${baseY} C${centerX - 6} ${baseY - 5} ${centerX - 3} ${baseY - 9} ${centerX} ${baseY - 12} C${centerX + 3} ${baseY - 9} ${centerX + 6} ${baseY - 5} ${centerX + 4} ${baseY} Z`}
      className={className}
    />
  );
}
