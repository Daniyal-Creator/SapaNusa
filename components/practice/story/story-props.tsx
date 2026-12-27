import type { ReactNode } from "react";

// Potongan gambar datar bergaris cokelat untuk panorama Mode Cerita. Semua koordinat di panorama 3800 x 800,
// dengan kaki benda di (x, y) dan ukuran diatur lewat s.

export const INK = "var(--color-heading)";
export const GROUND_Y = 640;

const OUTLINE = {
  stroke: INK,
  strokeWidth: 4,
  strokeLinejoin: "round",
  strokeLinecap: "round",
} as const;

type PlaceProps = { x: number; y?: number; s?: number; flip?: boolean };

function Place({
  x,
  y = GROUND_Y,
  s = 1,
  flip = false,
  shadow = 0,
  children,
}: PlaceProps & { shadow?: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {shadow > 0 && <ContactShadow halfWidth={shadow} />}
      {children}
    </g>
  );
}

/** Bayangan lonjong di kaki benda agar benda terlihat menapak tanah, bukan melayang. */
export function ContactShadow({
  halfWidth,
  x = 0,
  y = 0,
}: {
  halfWidth: number;
  x?: number;
  y?: number;
}) {
  return (
    <ellipse
      cx={x}
      cy={y}
      rx={halfWidth}
      ry={Math.min(Math.max(halfWidth * 0.12, 5), 24)}
      fill={INK}
      opacity={0.16}
    />
  );
}

/** Tiang bambu tempat tali umbul-umbul, lampion, atau lampu hias diikat. */
export function Pole({ x, top }: { x: number; top: number }) {
  return (
    <g>
      <ContactShadow halfWidth={18} x={x} y={GROUND_Y} />
      <path d={`M${x} ${GROUND_Y} V${top}`} stroke={INK} strokeWidth={10} />
      <path
        d={`M${x} ${GROUND_Y} V${top}`}
        stroke="var(--color-gold-light)"
        strokeWidth={5}
      />
      <path
        d={`M${x - 5} ${top + 60} H${x + 5} M${x - 5} ${top + 140} H${x + 5} M${x - 5} ${top + 220} H${x + 5}`}
        stroke={INK}
        strokeWidth={2.5}
      />
    </g>
  );
}

// Benda yang lebih jauh dibuat kecil, pucat, dan tanpa garis tepi seperti tertutup kabut.
export function DistantVillage({
  xs,
  y,
  color,
}: {
  xs: readonly number[];
  y: number;
  color: string;
}) {
  return (
    <g fill={color} opacity={0.38}>
      {xs.map((px, index) =>
        index % 3 === 2 ? (
          <g key={px}>
            <rect x={px - 3} y={y - 34} width="6" height="34" />
            <circle cx={px} cy={y - 46} r="22" />
          </g>
        ) : (
          <path
            key={px}
            d={`M${px - 30} ${y} V${y - 26} L${px - 40} ${y - 26} L${px - 14} ${y - 50} H${px + 14} L${px + 40} ${y - 26} L${px + 30} ${y - 26} V${y} Z`}
          />
        ),
      )}
    </g>
  );
}

export function Ground({ color, edge }: { color: string; edge: string }) {
  return (
    <>
      <path
        d={`M0 ${GROUND_Y - 18} Q400 ${GROUND_Y - 34} 800 ${GROUND_Y - 16} T1600 ${GROUND_Y - 20} T2400 ${GROUND_Y - 14} T3200 ${GROUND_Y - 22} T4000 ${GROUND_Y - 18} V800 H0 Z`}
        fill={color}
        {...OUTLINE}
      />
      <path
        d={`M0 ${GROUND_Y + 60} Q800 ${GROUND_Y + 40} 1600 ${GROUND_Y + 62} T3200 ${GROUND_Y + 50} T4800 ${GROUND_Y + 56} V800 H0 Z`}
        fill={edge}
        opacity={0.55}
      />
    </>
  );
}

export function Hills({ color, y = 470 }: { color: string; y?: number }) {
  return (
    <path
      d={`M0 ${y + 40} Q240 ${y - 90} 520 ${y + 10} T1060 ${y - 20} Q1320 ${y - 120} 1600 ${y + 20} T2160 ${y - 10} Q2460 ${y - 110} 2760 ${y + 10} T3200 ${y - 30} Q3460 ${y - 100} 3700 ${y} T4200 ${y - 20} V${GROUND_Y} H0 Z`}
      fill={color}
      opacity={0.6}
    />
  );
}

export function Mountain({ x, color }: { x: number; color: string }) {
  return (
    <path
      d={`M${x - 420} 520 L${x - 90} 250 Q${x} 200 ${x + 90} 250 L${x + 420} 520 Z`}
      fill={color}
      opacity={0.5}
    />
  );
}

export function Tree({
  crown = "var(--color-paddy)",
  ...place
}: PlaceProps & { crown?: string }) {
  return (
    <Place {...place} shadow={80}>
      <path
        d="M-10 0 L-7 -90 H7 L10 0 Z"
        fill="var(--color-bronze-dark)"
        {...OUTLINE}
      />
      <circle cx="-40" cy="-120" r="48" fill={crown} {...OUTLINE} />
      <circle cx="38" cy="-128" r="52" fill={crown} {...OUTLINE} />
      <circle cx="0" cy="-176" r="58" fill={crown} {...OUTLINE} />
      <path
        d="M-20 -170 q12 -14 26 -4 M18 -120 q12 -12 24 0"
        fill="none"
        stroke={INK}
        strokeWidth={3}
        opacity={0.4}
      />
    </Place>
  );
}

export function Palm(place: PlaceProps) {
  return (
    <Place {...place} shadow={46}>
      <path
        d="M-8 0 Q-2 -120 26 -230 L38 -228 Q12 -120 10 0 Z"
        fill="var(--color-bronze)"
        {...OUTLINE}
      />
      {[
        "M32 -230 Q-20 -290 -100 -226 Q-30 -244 32 -218",
        "M32 -230 Q90 -296 160 -222 Q90 -246 32 -218",
        "M32 -230 Q-30 -220 -60 -140 Q-6 -196 36 -220",
        "M32 -230 Q96 -214 120 -136 Q70 -196 28 -220",
        "M32 -230 Q50 -300 0 -330 Q18 -280 24 -228",
      ].map((d) => (
        <path key={d} d={d} fill="var(--color-paddy)" {...OUTLINE} />
      ))}
      <circle
        cx="26"
        cy="-222"
        r="10"
        fill="var(--color-bronze-dark)"
        {...OUTLINE}
      />
      <circle
        cx="40"
        cy="-218"
        r="10"
        fill="var(--color-bronze-dark)"
        {...OUTLINE}
      />
    </Place>
  );
}

export function Joglo({
  wall = "var(--color-surface)",
  roof = "var(--color-terracotta)",
  ...place
}: PlaceProps & { wall?: string; roof?: string }) {
  return (
    <Place {...place} shadow={200}>
      <rect
        x="-150"
        y="-210"
        width="300"
        height="210"
        fill={wall}
        {...OUTLINE}
      />
      <path
        d="M-210 -210 L-120 -290 H120 L210 -210 Z"
        fill={roof}
        {...OUTLINE}
      />
      <path d="M-120 -290 L-60 -360 H60 L120 -290 Z" fill={roof} {...OUTLINE} />
      <path
        d="M-200 -220 H200 M-114 -298 H114"
        stroke={INK}
        strokeWidth={3}
        opacity={0.35}
      />
      <rect
        x="-34"
        y="-168"
        width="68"
        height="168"
        rx="4"
        fill="var(--color-bronze-dark)"
        {...OUTLINE}
      />
      <circle cx="20" cy="-84" r="4" fill="var(--color-gold)" />
      <rect
        x="-124"
        y="-150"
        width="60"
        height="60"
        fill="var(--color-teal)"
        {...OUTLINE}
      />
      <rect
        x="64"
        y="-150"
        width="60"
        height="60"
        fill="var(--color-teal)"
        {...OUTLINE}
      />
      <path
        d="M-94 -150 V-90 M94 -150 V-90 M-124 -120 H-64 M64 -120 H124"
        stroke={INK}
        strokeWidth={3}
      />
      <rect
        x="-170"
        y="-6"
        width="340"
        height="12"
        fill="var(--color-bronze-light)"
        {...OUTLINE}
      />
    </Place>
  );
}

export function Pendopo({
  roof = "var(--color-bronze-dark)",
  floor = "var(--color-bronze-light)",
  ...place
}: PlaceProps & { roof?: string; floor?: string }) {
  return (
    <Place {...place} shadow={250}>
      <rect
        x="-230"
        y="-30"
        width="460"
        height="30"
        fill={floor}
        {...OUTLINE}
      />
      {[-190, -70, 70, 190].map((px) => (
        <rect
          key={px}
          x={px - 9}
          y="-190"
          width="18"
          height="160"
          fill="var(--color-bronze)"
          {...OUTLINE}
        />
      ))}
      <path
        d="M-270 -190 L-150 -270 H150 L270 -190 Z"
        fill={roof}
        {...OUTLINE}
      />
      <path d="M-150 -270 L-80 -340 H80 L150 -270 Z" fill={roof} {...OUTLINE} />
      <path d="M-250 -200 H250" stroke="var(--color-gold)" strokeWidth={6} />
    </Place>
  );
}

export function Gapura({
  color = "var(--color-terracotta)",
  ...place
}: PlaceProps & { color?: string }) {
  const half = (
    <>
      <path
        d="M40 0 V-200 L60 -220 V-260 L80 -280 V-320 H120 V-280 L140 -260 V-220 L160 -200 V0 Z"
        fill={color}
        {...OUTLINE}
      />
      <path
        d="M60 -150 H140 M70 -100 H130 M80 -250 H120"
        stroke={INK}
        strokeWidth={3}
        opacity={0.45}
      />
    </>
  );
  return (
    <Place {...place} shadow={170}>
      <g>{half}</g>
      <g transform="scale(-1 1)">{half}</g>
    </Place>
  );
}

export function Stall({
  awning = "var(--color-cta)",
  goods = [
    "var(--color-gold)",
    "var(--color-paddy)",
    "var(--color-terracotta)",
  ],
  ...place
}: PlaceProps & { awning?: string; goods?: readonly string[] }) {
  return (
    <Place {...place} shadow={160}>
      <rect
        x="-130"
        y="-200"
        width="12"
        height="200"
        fill="var(--color-bronze)"
        {...OUTLINE}
      />
      <rect
        x="118"
        y="-200"
        width="12"
        height="200"
        fill="var(--color-bronze)"
        {...OUTLINE}
      />
      <path
        d="M-160 -200 L-130 -250 H130 L160 -200 Z"
        fill={awning}
        {...OUTLINE}
      />
      <path
        d="M-160 -200 Q-133 -176 -107 -200 Q-80 -176 -53 -200 Q-27 -176 0 -200 Q27 -176 53 -200 Q80 -176 107 -200 Q133 -176 160 -200"
        fill="var(--color-card)"
        {...OUTLINE}
      />
      <rect
        x="-140"
        y="-90"
        width="280"
        height="90"
        fill="var(--color-bronze-light)"
        {...OUTLINE}
      />
      <path d="M-140 -60 H140" stroke={INK} strokeWidth={3} opacity={0.35} />
      <path
        d="M-130 -90 Q0 -78 130 -90"
        fill="none"
        stroke={INK}
        strokeWidth={3}
      />
      {[-90, -30, 30, 90].map((gx, index) => (
        <g key={gx}>
          <circle
            cx={gx - 12}
            cy="-104"
            r="15"
            fill={goods[index % goods.length]}
            {...OUTLINE}
          />
          <circle
            cx={gx + 12}
            cy="-104"
            r="15"
            fill={goods[(index + 1) % goods.length]}
            {...OUTLINE}
          />
          <circle
            cx={gx}
            cy="-124"
            r="15"
            fill={goods[(index + 2) % goods.length]}
            {...OUTLINE}
          />
        </g>
      ))}
    </Place>
  );
}

export function Bunting({
  x1,
  x2,
  y,
  sag = 40,
}: {
  x1: number;
  x2: number;
  y: number;
  sag?: number;
}) {
  const colors = [
    "var(--color-cta)",
    "var(--color-gold)",
    "var(--color-teal)",
    "var(--color-plum)",
    "var(--color-paddy)",
  ];
  const count = Math.round((x2 - x1) / 46);
  const flags = Array.from({ length: count }, (_, index) => {
    const t = (index + 0.5) / count;
    const px = x1 + (x2 - x1) * t;
    const py = y + 4 * sag * t * (1 - t);
    return (
      <path
        key={index}
        d={`M${px - 16} ${py} L${px + 16} ${py} L${px} ${py + 30} Z`}
        fill={colors[index % colors.length]}
        {...OUTLINE}
        strokeWidth={3}
        className="motion-safe:animate-story-flutter"
        style={{
          transformBox: "fill-box",
          transformOrigin: "50% 0%",
          animationDelay: `${(index % 6) * 0.25}s`,
        }}
      />
    );
  });
  return (
    <>
      <path
        d={`M${x1} ${y} Q${(x1 + x2) / 2} ${y + 2 * sag} ${x2} ${y}`}
        fill="none"
        stroke={INK}
        strokeWidth={3}
      />
      {flags}
    </>
  );
}

export function Lantern({
  x,
  y,
  color = "var(--color-cta)",
}: {
  x: number;
  y: number;
  color?: string;
}) {
  return (
    <g
      className="motion-safe:animate-lantern-drift"
      style={{ transformBox: "fill-box", transformOrigin: "top" }}
    >
      <path d={`M${x} ${y - 30} V${y}`} stroke={INK} strokeWidth={3} />
      <ellipse cx={x} cy={y + 26} rx="22" ry="28" fill={color} {...OUTLINE} />
      <path
        d={`M${x - 12} ${y + 2} V${y + 50} M${x + 12} ${y + 2} V${y + 50}`}
        stroke={INK}
        strokeWidth={2}
        opacity={0.4}
      />
      <rect
        x={x - 10}
        y={y - 2}
        width="20"
        height="8"
        fill="var(--color-gold)"
        {...OUTLINE}
        strokeWidth={3}
      />
    </g>
  );
}

export function Fence({ x1, x2 }: { x1: number; x2: number }) {
  const posts = [];
  for (let px = x1; px <= x2; px += 34) {
    posts.push(
      <path
        key={px}
        d={`M${px - 8} ${GROUND_Y} V${GROUND_Y - 66} L${px} ${GROUND_Y - 78} L${px + 8} ${GROUND_Y - 66} V${GROUND_Y} Z`}
        fill="var(--color-gold-light)"
        {...OUTLINE}
        strokeWidth={3}
      />,
    );
  }
  return (
    <>
      <path
        d={`M${x1 - 10} ${GROUND_Y - 46} H${x2 + 10} M${x1 - 10} ${GROUND_Y - 22} H${x2 + 10}`}
        stroke="var(--color-bronze)"
        strokeWidth={8}
      />
      {posts}
    </>
  );
}

export function TableWithFood(place: PlaceProps) {
  return (
    <Place {...place} shadow={120}>
      <rect
        x="-120"
        y="-80"
        width="240"
        height="18"
        rx="4"
        fill="var(--color-bronze)"
        {...OUTLINE}
      />
      <path d="M-100 -62 V0 M100 -62 V0" stroke={INK} strokeWidth={10} />
      <path
        d="M-100 -62 V0 M100 -62 V0"
        stroke="var(--color-bronze)"
        strokeWidth={4}
      />
      <ellipse
        cx="-50"
        cy="-88"
        rx="44"
        ry="10"
        fill="var(--color-card)"
        {...OUTLINE}
      />
      <path
        d="M-80 -94 Q-50 -130 -20 -94 Z"
        fill="var(--color-paddy)"
        {...OUTLINE}
      />
      <path
        d="M20 -80 Q22 -120 56 -122 Q90 -120 92 -80 Z"
        fill="var(--color-card)"
        {...OUTLINE}
      />
      <path
        d="M40 -130 q-8 -14 0 -26 M60 -132 q-8 -14 0 -26 M80 -130 q-8 -14 0 -26"
        fill="none"
        stroke={INK}
        strokeWidth={3}
        opacity={0.5}
      />
    </Place>
  );
}

export function Bench(place: PlaceProps) {
  return (
    <Place {...place} shadow={90}>
      <rect
        x="-90"
        y="-54"
        width="180"
        height="16"
        rx="4"
        fill="var(--color-bronze)"
        {...OUTLINE}
      />
      <path d="M-74 -38 V0 M74 -38 V0" stroke={INK} strokeWidth={9} />
    </Place>
  );
}

export function Bush({
  color = "var(--color-paddy)",
  ...place
}: PlaceProps & { color?: string }) {
  return (
    <Place {...place} shadow={72}>
      <path
        d="M-70 0 Q-80 -50 -36 -54 Q-20 -90 18 -70 Q60 -80 66 -40 Q90 -20 70 0 Z"
        fill={color}
        {...OUTLINE}
      />
    </Place>
  );
}

export function Gong(place: PlaceProps) {
  return (
    <Place {...place} shadow={95}>
      <path d="M-80 0 V-200 M80 0 V-200" stroke={INK} strokeWidth={14} />
      <path
        d="M-80 0 V-200 M80 0 V-200"
        stroke="var(--color-bronze-dark)"
        strokeWidth={8}
      />
      <path
        d="M-100 -200 Q0 -240 100 -200"
        fill="none"
        stroke={INK}
        strokeWidth={14}
      />
      <path
        d="M-100 -200 Q0 -240 100 -200"
        fill="none"
        stroke="var(--color-cta)"
        strokeWidth={8}
      />
      <circle cx="0" cy="-112" r="62" fill="var(--color-gold)" {...OUTLINE} />
      <circle cx="0" cy="-112" r="20" fill="var(--color-bronze)" {...OUTLINE} />
      <path d="M0 -174 V-214" stroke={INK} strokeWidth={3} />
    </Place>
  );
}

export function Saron(place: PlaceProps) {
  return (
    <Place {...place} shadow={110}>
      <path
        d="M-110 0 L-90 -50 H90 L110 0 Z"
        fill="var(--color-cta-dark)"
        {...OUTLINE}
      />
      {[-70, -40, -10, 20, 50, 80].map((bx) => (
        <rect
          key={bx}
          x={bx - 12}
          y="-66"
          width="24"
          height="16"
          rx="3"
          fill="var(--color-gold)"
          {...OUTLINE}
          strokeWidth={3}
        />
      ))}
    </Place>
  );
}

export function BatikCloth({
  color = "var(--color-plum)",
  ...place
}: PlaceProps & { color?: string }) {
  return (
    <Place {...place} shadow={118}>
      <path
        d="M-120 -230 H120 M-110 -230 V0 M110 -230 V0"
        stroke={INK}
        strokeWidth={10}
      />
      <path
        d="M-110 -230 V0 M110 -230 V0"
        stroke="var(--color-bronze)"
        strokeWidth={5}
      />
      <path d="M-96 -226 H96 V-60 Q0 -44 -96 -60 Z" fill={color} {...OUTLINE} />
      {[-60, 0, 60].map((cx) =>
        [-190, -130].map((cy) => (
          <g key={`${cx}${cy}`} fill="var(--color-gold-light)" opacity={0.85}>
            <ellipse cx={cx} cy={cy - 12} rx="8" ry="14" />
            <ellipse cx={cx} cy={cy + 12} rx="8" ry="14" />
            <ellipse cx={cx - 12} cy={cy} rx="14" ry="8" />
            <ellipse cx={cx + 12} cy={cy} rx="14" ry="8" />
          </g>
        )),
      )}
    </Place>
  );
}

export function Angkot(place: PlaceProps) {
  return (
    <Place {...place} shadow={175}>
      <path
        d="M-170 -30 V-150 Q-170 -170 -150 -170 H90 Q120 -170 140 -130 L170 -90 V-30 Z"
        fill="var(--color-teal)"
        {...OUTLINE}
      />
      <rect
        x="-150"
        y="-150"
        width="70"
        height="50"
        rx="6"
        fill="var(--color-silver-light)"
        {...OUTLINE}
      />
      <rect
        x="-66"
        y="-150"
        width="70"
        height="50"
        rx="6"
        fill="var(--color-silver-light)"
        {...OUTLINE}
      />
      <path
        d="M20 -150 H84 Q104 -150 118 -120 L132 -100 H20 Z"
        fill="var(--color-silver-light)"
        {...OUTLINE}
      />
      <path d="M-170 -76 H170" stroke="var(--color-gold)" strokeWidth={10} />
      <circle
        cx="-100"
        cy="-26"
        r="30"
        fill="var(--color-heading)"
        {...OUTLINE}
      />
      <circle
        cx="100"
        cy="-26"
        r="30"
        fill="var(--color-heading)"
        {...OUTLINE}
      />
      <circle cx="-100" cy="-26" r="11" fill="var(--color-silver)" />
      <circle cx="100" cy="-26" r="11" fill="var(--color-silver)" />
    </Place>
  );
}

export function Boat(place: PlaceProps) {
  return (
    <Place {...place} shadow={190}>
      <path
        d="M-200 -70 Q-180 0 -100 0 H120 Q190 0 210 -80 Q0 -50 -200 -70 Z"
        fill="var(--color-cta)"
        {...OUTLINE}
      />
      <path
        d="M-190 -54 Q0 -36 204 -62"
        fill="none"
        stroke="var(--color-card)"
        strokeWidth={8}
      />
      <path d="M-10 -66 V-300" stroke={INK} strokeWidth={8} />
      <path
        d="M-4 -290 Q110 -200 120 -80 H-4 Z"
        fill="var(--color-card)"
        {...OUTLINE}
      />
      <path
        d="M-4 -290 L-120 -110 H-4 Z"
        fill="var(--color-gold-light)"
        {...OUTLINE}
      />
    </Place>
  );
}

// Layangan selalu ditarik tali ke tangan pemainnya; badannya bergoyang di titik ikat, jadi tali tetap tersambung.
export function Kite({
  x,
  y,
  color,
  handX,
  handY,
}: {
  x: number;
  y: number;
  color: string;
  handX: number;
  handY: number;
}) {
  return (
    <g>
      <path
        d={`M${x} ${y} Q${(x + handX) / 2 + 40} ${(y + handY) / 2 + 30} ${handX} ${handY}`}
        fill="none"
        stroke={INK}
        strokeWidth={2}
        opacity={0.75}
      />
      <g
        className="motion-safe:animate-story-sway"
        style={{
          transformBox: "view-box",
          transformOrigin: `${x}px ${y}px`,
          animationDuration: "3s",
        }}
      >
        <path
          d={`M${x} ${y - 50} L${x + 36} ${y} L${x} ${y + 60} L${x - 36} ${y} Z`}
          fill={color}
          {...OUTLINE}
        />
        <path
          d={`M${x} ${y - 50} V${y + 60} M${x - 36} ${y} H${x + 36}`}
          stroke={INK}
          strokeWidth={2}
        />
        <path
          d={`M${x} ${y + 60} q20 30 -8 60 q-22 30 10 70`}
          fill="none"
          stroke={INK}
          strokeWidth={2}
        />
        <path
          d={`M${x - 6} ${y + 110} l12 6 -12 6 Z M${x - 4} ${y + 150} l12 6 -12 6 Z`}
          fill="var(--color-gold)"
          stroke={INK}
          strokeWidth={1.5}
        />
      </g>
    </g>
  );
}

export function Sea({ top = 470 }: { top?: number }) {
  return (
    <rect
      x="0"
      y={top}
      width="3800"
      height={GROUND_Y - top + 40}
      fill="var(--color-teal)"
      opacity={0.75}
    />
  );
}

export function CoconutCart(place: PlaceProps) {
  return (
    <Place {...place} shadow={120}>
      <rect
        x="-110"
        y="-110"
        width="220"
        height="70"
        rx="8"
        fill="var(--color-gold-light)"
        {...OUTLINE}
      />
      <circle
        cx="-70"
        cy="-22"
        r="22"
        fill="var(--color-heading)"
        {...OUTLINE}
      />
      <circle
        cx="70"
        cy="-22"
        r="22"
        fill="var(--color-heading)"
        {...OUTLINE}
      />
      {[-70, -26, 18, 62].map((cx) => (
        <circle
          key={cx}
          cx={cx}
          cy="-132"
          r="24"
          fill="var(--color-paddy)"
          {...OUTLINE}
        />
      ))}
      <path d="M-100 -110 V-230 M100 -110 V-230" stroke={INK} strokeWidth={6} />
      <path
        d="M-140 -230 Q0 -290 140 -230 Z"
        fill="var(--color-cta)"
        {...OUTLINE}
      />
    </Place>
  );
}

export function Umbul({ x, color }: { x: number; color: string }) {
  return (
    <g>
      <path
        d={`M${x} ${GROUND_Y} V${GROUND_Y - 330}`}
        stroke={INK}
        strokeWidth={8}
      />
      <path
        d={`M${x} ${GROUND_Y} V${GROUND_Y - 330}`}
        stroke="var(--color-bronze)"
        strokeWidth={4}
      />
      <path
        d={`M${x} ${GROUND_Y - 330} Q${x + 60} ${GROUND_Y - 300} ${x + 40} ${GROUND_Y - 180} Q${x + 20} ${GROUND_Y - 220} ${x + 4} ${GROUND_Y - 200} Z`}
        fill={color}
        {...OUTLINE}
        strokeWidth={3}

        className="motion-safe:animate-story-flutter"
        style={{ transformBox: "fill-box", transformOrigin: "0% 0%" }}
      />
    </g>
  );
}

export function Window({
  x,
  y,
  w = 120,
  h = 90,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
}) {
  return (
    <>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill="var(--color-silver-light)"
        {...OUTLINE}
      />
      <path
        d={`M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}`}
        stroke={INK}
        strokeWidth={3}
      />
    </>
  );
}

export function RiceField({
  x1,
  x2,
  y = 520,
}: {
  x1: number;
  x2: number;
  y?: number;
}) {
  const rows = [0, 1, 2];
  return (
    <g>
      {rows.map((row) => (
        <path
          key={row}
          d={`M${x1 - row * 30} ${y + row * 38} Q${(x1 + x2) / 2} ${y + row * 38 - 18} ${x2 + row * 30} ${y + row * 38} V${y + row * 38 + 38} H${x1 - row * 30} Z`}
          fill={row % 2 ? "var(--color-paddy-light)" : "var(--color-paddy)"}
          {...OUTLINE}
          strokeWidth={3}
        />
      ))}
      {Array.from({ length: Math.floor((x2 - x1) / 36) }, (_, index) =>
        rows.map((row) => {
          const px = x1 + 18 + index * 36 + (row % 2) * 12;
          const py = y + row * 38 + 26;
          return (
            <path
              key={`${index}-${row}`}
              d={`M${px} ${py} l-6 -16 M${px} ${py} V${py - 18} M${px} ${py} l6 -16`}
              stroke="var(--color-success)"
              strokeWidth={3}
              strokeLinecap="round"
            />
          );
        }),
      )}
    </g>
  );
}

export function Well(place: PlaceProps) {
  return (
    <Place {...place} shadow={72}>
      <rect
        x="-60"
        y="-70"
        width="120"
        height="70"
        fill="var(--color-silver)"
        {...OUTLINE}
      />
      <path
        d="M-60 -46 H60 M-60 -22 H60 M-20 -70 V-46 M24 -46 V-22 M-10 -22 V0"
        stroke={INK}
        strokeWidth={3}
        opacity={0.4}
      />
      <path d="M-50 -70 V-170 M50 -70 V-170" stroke={INK} strokeWidth={9} />
      <path
        d="M-80 -168 L0 -210 L80 -168 Z"
        fill="var(--color-terracotta)"
        {...OUTLINE}
      />
      <path d="M0 -168 V-110" stroke={INK} strokeWidth={2.5} />
      <path
        d="M-14 -110 H14 L10 -84 H-10 Z"
        fill="var(--color-bronze)"
        {...OUTLINE}
        strokeWidth={3}
      />
    </Place>
  );
}

export function Bicycle(place: PlaceProps) {
  return (
    <Place {...place} shadow={88}>
      <circle
        cx="-56"
        cy="-34"
        r="34"
        fill="none"
        {...OUTLINE}
        strokeWidth={6}
      />
      <circle
        cx="56"
        cy="-34"
        r="34"
        fill="none"
        {...OUTLINE}
        strokeWidth={6}
      />
      <path
        d="M-56 -34 L-14 -34 L20 -80 L-26 -80 Z M20 -80 L56 -34 M-14 -34 L-30 -94 M14 -96 L24 -96 M20 -80 L18 -100"
        fill="none"
        stroke="var(--color-teal)"
        strokeWidth={7}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M-44 -96 H-16"
        stroke={INK}
        strokeWidth={8}
        strokeLinecap="round"
      />
      <path
        d="M44 -84 h28 v20 h-28 Z"
        fill="var(--color-bronze-light)"
        {...OUTLINE}
        strokeWidth={3}
      />
    </Place>
  );
}

export function Basket({
  fill = "var(--color-paddy)",
  ...place
}: PlaceProps & { fill?: string }) {
  return (
    <Place {...place} shadow={48}>
      {[-22, 0, 22].map((cx) => (
        <circle
          key={cx}
          cx={cx}
          cy="-54"
          r="18"
          fill={fill}
          {...OUTLINE}
          strokeWidth={3}
        />
      ))}
      <path
        d="M-48 -50 H48 L38 0 H-38 Z"
        fill="var(--color-bronze-light)"
        {...OUTLINE}
      />
      <path
        d="M-44 -34 H44 M-40 -18 H40"
        stroke={INK}
        strokeWidth={2.5}
        opacity={0.5}
      />
    </Place>
  );
}

export function RiceSack(place: PlaceProps) {
  return (
    <Place {...place} shadow={42}>
      <path
        d="M-40 0 Q-50 -50 -34 -84 Q0 -96 34 -84 Q50 -50 40 0 Z"
        fill="var(--color-card)"
        {...OUTLINE}
      />
      <path
        d="M-34 -84 Q0 -66 34 -84"
        fill="var(--color-silver-light)"
        {...OUTLINE}
        strokeWidth={3}
      />
      <path
        d="M-20 -40 H20 M-14 -28 H14"
        stroke="var(--color-cta)"
        strokeWidth={5}
      />
    </Place>
  );
}

export function Bananas({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path d={`M${x} ${y - 30} V${y}`} stroke={INK} strokeWidth={3} />
      {[-18, -6, 6, 18].map((dx, index) => (
        <path
          key={dx}
          d={`M${x + dx} ${y} q${-10 + index * 4} 30 ${4 + index * 2} 58`}
          fill="none"
          stroke={INK}
          strokeWidth={16}
          strokeLinecap="round"
        />
      ))}
      {[-18, -6, 6, 18].map((dx, index) => (
        <path
          key={`f${dx}`}
          d={`M${x + dx} ${y} q${-10 + index * 4} 30 ${4 + index * 2} 58`}
          fill="none"
          stroke="var(--color-gold)"
          strokeWidth={10}
          strokeLinecap="round"
        />
      ))}
    </g>
  );
}

export function BananaTree(place: PlaceProps) {
  return (
    <Place {...place} shadow={44}>
      <path d="M-12 0 V-180 H12 V0 Z" fill="var(--color-paddy)" {...OUTLINE} />
      <path
        d="M0 -180 Q-120 -230 -150 -150 Q-80 -190 0 -170 Z"
        fill="var(--color-success)"
        {...OUTLINE}
      />
      <path
        d="M0 -180 Q120 -240 160 -160 Q80 -196 0 -170 Z"
        fill="var(--color-paddy)"
        {...OUTLINE}
      />
      <path
        d="M0 -180 Q-20 -300 40 -320 Q20 -260 4 -176 Z"
        fill="var(--color-paddy)"
        {...OUTLINE}
      />
      <path
        d="M0 -176 Q-80 -110 -100 -60 Q-40 -110 6 -160 Z"
        fill="var(--color-success)"
        {...OUTLINE}
      />
    </Place>
  );
}

export function StreetLamp(place: PlaceProps) {
  return (
    <Place {...place} shadow={26}>
      <path
        d="M0 0 V-240 Q0 -270 30 -270 H50"
        fill="none"
        stroke={INK}
        strokeWidth={10}
      />
      <path
        d="M36 -270 H68 L62 -248 H42 Z"
        fill="var(--color-gold-light)"
        {...OUTLINE}
        strokeWidth={3}
      />
    </Place>
  );
}

export function Flowers({
  x,
  color = "var(--color-cta)",
}: {
  x: number;
  color?: string;
}) {
  return (
    <g>
      {[-30, 0, 30].map((dx, index) => (
        <g key={dx}>
          <path
            d={`M${x + dx} ${GROUND_Y} V${GROUND_Y - 40 - index * 8}`}
            stroke="var(--color-success)"
            strokeWidth={4}
          />
          <circle
            cx={x + dx}
            cy={GROUND_Y - 44 - index * 8}
            r="11"
            fill={index === 1 ? "var(--color-gold)" : color}
            {...OUTLINE}
            strokeWidth={3}
          />
          <circle
            cx={x + dx}
            cy={GROUND_Y - 44 - index * 8}
            r="4"
            fill="var(--color-card)"
          />
        </g>
      ))}
    </g>
  );
}

export function Kentongan({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path d={`M${x} ${y - 20} V${y}`} stroke={INK} strokeWidth={3} />
      <rect
        x={x - 16}
        y={y}
        width="32"
        height="60"
        rx="12"
        fill="var(--color-bronze)"
        {...OUTLINE}
        strokeWidth={3}
      />
      <path d={`M${x} ${y + 14} V${y + 46}`} stroke={INK} strokeWidth={5} />
    </g>
  );
}

export function Signboard({
  x,
  y,
  w = 180,
  color = "var(--color-card)",
}: {
  x: number;
  y: number;
  w?: number;
  color?: string;
}) {
  return (
    <g>
      <rect
        x={x - w / 2}
        y={y}
        width={w}
        height="52"
        rx="10"
        fill={color}
        {...OUTLINE}
      />
      <path
        d={`M${x - w / 2 + 26} ${y + 26} H${x + w / 2 - 26}`}
        stroke={INK}
        strokeWidth={6}
        strokeDasharray="22 10"
      />
    </g>
  );
}

export function Sandcastle(place: PlaceProps) {
  return (
    <Place {...place} shadow={74}>
      <path
        d="M-70 0 V-50 H-50 V-62 H-38 V-50 H-12 V-90 H-2 V-100 H12 V-90 H22 V-50 H44 V-62 H56 V-50 H70 V0 Z"
        fill="var(--color-gold-light)"
        {...OUTLINE}
      />
      <path
        d="M5 -100 V-130 L30 -120 L5 -112"
        fill="var(--color-cta)"
        {...OUTLINE}
        strokeWidth={3}
      />
      <rect
        x="-10"
        y="-30"
        width="20"
        height="30"
        rx="10"
        fill="var(--color-bronze)"
      />
    </Place>
  );
}

export function FishingNet({ x1, x2 }: { x1: number; x2: number }) {
  const y = GROUND_Y - 130;
  return (
    <g>
      <path
        d={`M${x1} ${GROUND_Y} V${y - 10} M${x2} ${GROUND_Y} V${y - 10}`}
        stroke={INK}
        strokeWidth={9}
      />
      <path
        d={`M${x1} ${y} Q${(x1 + x2) / 2} ${y + 90} ${x2} ${y}`}
        fill="var(--color-teal)"
        fillOpacity={0.25}
        stroke={INK}
        strokeWidth={3}
      />
      {Array.from({ length: 6 }, (_, index) => {
        const px = x1 + ((x2 - x1) * (index + 1)) / 7;
        return (
          <path
            key={px}
            d={`M${px} ${y + 4} V${y + 60}`}
            stroke={INK}
            strokeWidth={1.5}
          />
        );
      })}
      <path
        d={`M${x1 + 10} ${y + 24} Q${(x1 + x2) / 2} ${y + 70} ${x2 - 10} ${y + 24}`}
        fill="none"
        stroke={INK}
        strokeWidth={1.5}
      />
      <circle
        cx={x1 + 50}
        cy={y + 30}
        r="8"
        fill="var(--color-cta)"
        {...OUTLINE}
        strokeWidth={2}
      />
      <circle
        cx={x2 - 60}
        cy={y + 34}
        r="8"
        fill="var(--color-cta)"
        {...OUTLINE}
        strokeWidth={2}
      />
    </g>
  );
}

export function Rug({ x, y, w = 300 }: { x: number; y: number; w?: number }) {
  return (
    <g>
      <ellipse
        cx={x}
        cy={y}
        rx={w / 2}
        ry="16"
        fill="var(--color-teal)"
        {...OUTLINE}
        strokeWidth={3}
      />
      <ellipse
        cx={x}
        cy={y}
        rx={w / 2 - 24}
        ry="8"
        fill="none"
        stroke="var(--color-gold)"
        strokeWidth={3}
      />
    </g>
  );
}

export function StringLights({
  x1,
  x2,
  y,
  sag = 40,
}: {
  x1: number;
  x2: number;
  y: number;
  sag?: number;
}) {
  const count = Math.round((x2 - x1) / 50);
  const colors = [
    "var(--color-gold)",
    "var(--color-cta)",
    "var(--color-teal)",
    "var(--color-card)",
  ];
  return (
    <g>
      <path
        d={`M${x1} ${y} Q${(x1 + x2) / 2} ${y + 2 * sag} ${x2} ${y}`}
        fill="none"
        stroke={INK}
        strokeWidth={2.5}
      />
      {Array.from({ length: count }, (_, index) => {
        const t = (index + 0.5) / count;
        const px = x1 + (x2 - x1) * t;
        const py = y + 4 * sag * t * (1 - t);
        return (
          <circle
            key={index}
            cx={px}
            cy={py + 8}
            r="8"
            fill={colors[index % colors.length]}
            {...OUTLINE}
            strokeWidth={2.5}
          />
        );
      })}
    </g>
  );
}

// Tempat-tempat perpisahan di ujung kanan panorama (x 3220-3800).

export function Saung(place: PlaceProps) {
  return (
    <Place {...place} shadow={130}>
      {[-100, -40, 40, 100].map((px) => (
        <path key={px} d={`M${px} 0 V-150`} stroke={INK} strokeWidth={12} />
      ))}
      {[-100, -40, 40, 100].map((px) => (
        <path
          key={`i${px}`}
          d={`M${px} 0 V-150`}
          stroke="var(--color-bronze)"
          strokeWidth={6}
        />
      ))}
      <rect
        x="-120"
        y="-70"
        width="240"
        height="18"
        fill="var(--color-gold-light)"
        {...OUTLINE}
      />
      <path d="M-116 -62 H116" stroke={INK} strokeWidth={2} opacity={0.4} />
      <path
        d="M-160 -140 L0 -240 L160 -140 Q0 -120 -160 -140 Z"
        fill="var(--color-highlight)"
        {...OUTLINE}
      />
      {[-120, -80, -40, 0, 40, 80, 120].map((px) => (
        <path
          key={`t${px}`}
          d={`M${px * 0.9} ${-140 + Math.abs(px) * 0 - 4} L${px * 0.4} -214`}
          stroke={INK}
          strokeWidth={2}
          opacity={0.35}
        />
      ))}
      <path
        d="M-70 -70 L-40 -52 M60 -52 l20 -18"
        stroke={INK}
        strokeWidth={3}
      />
    </Place>
  );
}

export function Scarecrow(place: PlaceProps) {
  return (
    <Place {...place} shadow={30}>
      <path
        d="M0 0 V-170 M-60 -120 H60"
        stroke={INK}
        strokeWidth={9}
        strokeLinecap="round"
      />
      <path
        d="M0 0 V-170 M-60 -120 H60"
        stroke="var(--color-bronze)"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <path
        d="M-46 -128 H46 L36 -70 H-36 Z"
        fill="var(--color-cta)"
        {...OUTLINE}
      />
      <path
        d="M-46 -128 L-66 -104 M46 -128 L66 -104"
        stroke={INK}
        strokeWidth={3}
      />
      <circle
        cx="0"
        cy="-152"
        r="18"
        fill="var(--color-gold-light)"
        {...OUTLINE}
      />
      <path
        d="M-44 -158 L0 -196 L44 -158 Z"
        fill="var(--color-highlight)"
        {...OUTLINE}
      />
      <path
        d="M-30 -56 l8 -16 M24 -58 l6 -14"
        stroke="var(--color-gold)"
        strokeWidth={4}
      />
    </Place>
  );
}

export function Car(place: PlaceProps) {
  return (
    <Place {...place} shadow={170}>
      <path
        d="M-170 -30 V-80 Q-170 -96 -150 -100 L-90 -108 L-50 -160 H70 L120 -104 L160 -96 Q176 -92 176 -76 V-30 Z"
        fill="var(--color-cta)"
        {...OUTLINE}
      />
      <path
        d="M-74 -104 L-44 -146 H4 V-104 Z M20 -104 V-146 H62 L100 -104 Z"
        fill="var(--color-silver-light)"
        {...OUTLINE}
        strokeWidth={3}
      />
      <rect
        x="-120"
        y="-186"
        width="170"
        height="26"
        rx="6"
        fill="var(--color-bronze-light)"
        {...OUTLINE}
        strokeWidth={3}
      />
      <path d="M-80 -186 V-160 M0 -186 V-160" stroke={INK} strokeWidth={3} />
      <rect
        x="150"
        y="-88"
        width="20"
        height="12"
        rx="3"
        fill="var(--color-gold-light)"
        {...OUTLINE}
        strokeWidth={2.5}
      />
      <circle cx="-100" cy="-26" r="30" fill={INK} />
      <circle cx="104" cy="-26" r="30" fill={INK} />
      <circle cx="-100" cy="-26" r="12" fill="var(--color-silver)" />
      <circle cx="104" cy="-26" r="12" fill="var(--color-silver)" />
    </Place>
  );
}

export function BusStop(place: PlaceProps) {
  return (
    <Place {...place} shadow={150}>
      <path d="M-130 0 V-230 M130 0 V-230" stroke={INK} strokeWidth={12} />
      <path
        d="M-130 0 V-230 M130 0 V-230"
        stroke="var(--color-teal)"
        strokeWidth={6}
      />
      <path
        d="M-170 -230 L-150 -262 H150 L170 -230 Z"
        fill="var(--color-teal)"
        {...OUTLINE}
      />
      <rect
        x="-118"
        y="-200"
        width="236"
        height="110"
        fill="var(--color-silver-light)"
        fillOpacity={0.5}
        {...OUTLINE}
        strokeWidth={3}
      />
      <rect
        x="-100"
        y="-56"
        width="200"
        height="14"
        rx="4"
        fill="var(--color-bronze)"
        {...OUTLINE}
      />
      <path d="M-84 -42 V0 M84 -42 V0" stroke={INK} strokeWidth={7} />
      <path d="M190 0 V-210" stroke={INK} strokeWidth={8} />
      <circle cx="190" cy="-226" r="24" fill="var(--color-card)" {...OUTLINE} />
      <rect
        x="178"
        y="-238"
        width="24"
        height="24"
        rx="4"
        fill="var(--color-teal)"
      />
    </Place>
  );
}

export function Lighthouse(place: PlaceProps) {
  return (
    <Place {...place} shadow={90}>
      <path
        d="M-90 0 Q-80 -50 -30 -60 Q20 -76 60 -50 Q96 -30 90 0 Z"
        fill="var(--color-silver)"
        {...OUTLINE}
      />
      <path
        d="M-36 -56 L-24 -330 H24 L36 -56 Z"
        fill="var(--color-card)"
        {...OUTLINE}
      />
      <path
        d="M-34 -120 H34 L32 -170 H-32 Z M-29 -230 H29 L27 -276 H-27 Z"
        fill="var(--color-cta)"
        stroke={INK}
        strokeWidth={3}
      />
      <rect
        x="-30"
        y="-370"
        width="60"
        height="40"
        fill="var(--color-gold-light)"
        {...OUTLINE}
      />
      <path
        d="M-40 -370 L0 -402 L40 -370 Z"
        fill="var(--color-cta)"
        {...OUTLINE}
      />
      <path d="M-42 -330 H42" stroke={INK} strokeWidth={6} />
    </Place>
  );
}

/** Dermaga kayu di atas air, dari pantai menjorok ke laut. */
export function Pier({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  const posts = [];
  for (let px = x1 + 30; px < x2; px += 110) posts.push(px);
  return (
    <g>
      {/* Tepi air melengkung mengikuti pasir, bukan garis lurus, lalu buih di sepanjang tepinya. */}
      <path
        d={`M${x1 + 30} ${y} Q${x1 - 30} ${y + 50} ${x1 - 10} ${y + 100} T${x1 - 70} ${GROUND_Y + 160} H${x2} V${y} Z`}
        fill="var(--color-teal)"
        opacity={0.85}
      />
      <path
        d={`M${x1 + 30} ${y} Q${x1 - 30} ${y + 50} ${x1 - 10} ${y + 100} T${x1 - 70} ${GROUND_Y + 160}`}
        fill="none"
        stroke="var(--color-card)"
        strokeWidth={8}
        opacity={0.7}
      />
      {posts.map((px) => (
        <rect
          key={px}
          x={px - 8}
          y={y}
          width="16"
          height={GROUND_Y + 160 - y}
          fill="var(--color-bronze-dark)"
          {...OUTLINE}
          strokeWidth={3}
        />
      ))}
      <rect
        x={x1 - 20}
        y={y - 14}
        width={x2 - x1 + 20}
        height="22"
        fill="var(--color-bronze)"
        {...OUTLINE}
      />
      {Array.from({ length: Math.floor((x2 - x1) / 40) }, (_, index) => (
        <path
          key={index}
          d={`M${x1 + index * 40} ${y - 14} V${y + 8}`}
          stroke={INK}
          strokeWidth={2}
          opacity={0.4}
        />
      ))}
    </g>
  );
}
