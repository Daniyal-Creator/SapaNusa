// Bagian gulungan kertas bersama: batang kayu, ornamen kepala kertas, dan ukiran sudut.
// Dipakai gulungan Riwayat main di Profil dan gulungan hasil Adu Kosakata.

// Bayangan yang dijatuhkan gagang ke kertas: gagang atas ke bawah, gagang bawah ke atas.
const ROLL_CAST_SHADOWS = {
  down: "drop-shadow-[0_5px_4px_rgb(92_46_14/0.4)]",
  up: "drop-shadow-[0_-4px_4px_rgb(92_46_14/0.3)]",
} as const;

type ScrollRollProps = {
  /** Arah bayangan gagang ke kertas yang terbentang. */
  castShadow: keyof typeof ROLL_CAST_SHADOWS;
};

// Kertas yang terbentang selebar kertas di gagang (inset-x-5 / short-desktop:inset-x-4 di ScrollRoll ditambah bingkai),
// pinggir kiri-kanannya sedikit gelap seolah melengkung.
export const UNROLLED_PAPER_WIDTH_CLASSES = "mx-[22px] short-desktop:mx-[18px]";
export const PAPER_EDGE_SHADOW_CLASSES =
  "shadow-[inset_14px_0_18px_-12px_rgb(124_67_24/0.45),inset_-14px_0_18px_-12px_rgb(124_67_24/0.45),inset_0_0_28px_rgb(196_127_69/0.25)]";

// Lengkung kertas di dekat gagang: gelap di titik masuk gulungan, lalu kilau tipis tempat kertas melengkung.
// Induknya harus relative; dipasang di luar area yang bisa digulir agar tetap menempel ke gagang.
const PAPER_CURL_CLASSES =
  "pointer-events-none absolute inset-x-0 z-10 h-10 from-[rgb(92_46_14/0.6)] via-[rgb(255_250_235/0.6)] via-30% to-transparent short-desktop:h-6";

export function PaperCurls() {
  return (
    <>
      <span
        aria-hidden="true"
        className={`top-0 bg-linear-to-b ${PAPER_CURL_CLASSES}`}
      />
      <span
        aria-hidden="true"
        className={`bottom-0 bg-linear-to-t ${PAPER_CURL_CLASSES}`}
      />
    </>
  );
}

// Gelombang terang-gelap tipis: bekas lengkungan kertas yang baru dibuka dari gulungan.
// Induknya harus isolate agar lapisan -z-10 tetap di atas warna kertas tetapi di bawah isinya.
export function PaperWaves() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 bg-[repeating-linear-gradient(to_bottom,rgb(124_67_24/0)_0,rgb(124_67_24/0.07)_26px,rgb(255_250_235/0.25)_44px,rgb(124_67_24/0)_60px)]"
    />
  );
}

// Kertas yang tergulung pada batang, dengan tutup kayu berukir di kedua ujungnya.
export function ScrollRoll({ castShadow }: ScrollRollProps) {
  return (
    <span
      className={`relative block h-10 short-desktop:h-6 ${ROLL_CAST_SHADOWS[castShadow]}`}
    >
      <span className="absolute inset-y-0 inset-x-5 overflow-hidden rounded-full border-2 border-bronze bg-linear-to-b from-page via-surface-strong to-bronze-light short-desktop:inset-x-4">
        <span className="absolute inset-x-6 top-1.5 h-1 rounded-full bg-page/80 short-desktop:top-1 short-desktop:h-0.5" />
        <span className="absolute inset-y-1 left-3 w-px bg-bronze/50" />
        <span className="absolute inset-y-1 left-5 w-px bg-bronze/30" />
        <span className="absolute inset-y-1 right-3 w-px bg-bronze/50" />
        <span className="absolute inset-y-1 right-5 w-px bg-bronze/30" />
        <RollBandPattern />
        {/* Bayangan silinder: kilau di atas, gelap di bawah, supaya gulungan terlihat bulat dan tebal. */}
        <span className="absolute inset-0 bg-linear-to-b from-white/50 from-10% via-transparent via-45% to-[rgb(92_46_14/0.4)]" />
      </span>
      <RollEndCap className="left-0" />
      <RollEndCap className="right-0 -scale-x-100" />
    </span>
  );
}

// Deretan belah ketupat emas di tengah gulungan, seperti hiasan pada gambar acuan.
function RollBandPattern() {
  return (
    <svg
      viewBox="0 0 120 12"
      aria-hidden="true"
      className="absolute top-1/2 left-1/2 h-3 w-30 -translate-x-1/2 -translate-y-1/2 short-desktop:h-2 short-desktop:w-20"
    >
      <path d="M0 6H120" className="stroke-gold/70" strokeWidth="1" />
      {[20, 40, 60, 80, 100].map((centerX) => (
        <path
          key={centerX}
          d={`M${centerX} 0l6 6-6 6-6-6Z`}
          className="fill-gold stroke-accent-brown"
          strokeWidth="0.8"
        />
      ))}
    </svg>
  );
}

// Tutup kayu menghadap kiri; ujung kanan memakai gambar yang sama dicerminkan.
function RollEndCap({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 28 48"
      aria-hidden="true"
      preserveAspectRatio="none"
      className={`absolute inset-y-[-4px] h-[calc(100%+8px)] w-7 short-desktop:w-5 ${className}`}
    >
      <rect
        x="0"
        y="15"
        width="8"
        height="18"
        rx="3"
        className="fill-bronze-dark"
      />
      <rect
        x="6"
        y="2"
        width="12"
        height="44"
        rx="5"
        className="fill-accent-brown stroke-bronze-dark"
        strokeWidth="1.5"
      />
      <rect
        x="8"
        y="5"
        width="3"
        height="38"
        rx="1.5"
        className="fill-bronze-light/60"
      />
      <rect x="13" y="2" width="1.6" height="44" className="fill-gold" />
      <rect
        x="18"
        y="8"
        width="10"
        height="32"
        rx="2"
        className="fill-bronze stroke-bronze-dark"
        strokeWidth="1.5"
      />
      <rect x="21.5" y="8" width="1.6" height="32" className="fill-gold" />
    </svg>
  );
}

export function PaperOrnament() {
  return (
    <svg
      viewBox="0 0 220 16"
      aria-hidden="true"
      className="mx-auto mb-1 h-4 w-3/5 short-desktop:hidden"
    >
      <path
        d="M8 8H84M136 8H212"
        className="stroke-border-deco"
        strokeWidth="1.2"
      />
      <path
        d="M84 8c6-6 12-6 14 0M136 8c-6-6-12-6-14 0M84 8c6 6 12 6 14 0M136 8c-6 6-12 6-14 0"
        fill="none"
        className="stroke-bronze"
        strokeWidth="1.4"
      />
      <path
        d="M110 1l7 7-7 7-7-7Z"
        className="fill-gold stroke-accent-brown"
        strokeWidth="1"
      />
      <circle cx="110" cy="8" r="1.8" className="fill-accent-brown" />
    </svg>
  );
}

const CORNER_POSITIONS = [
  "top-1.5 left-1.5",
  "top-1.5 right-1.5 -scale-x-100",
  "bottom-1.5 left-1.5 -scale-y-100",
  "right-1.5 bottom-1.5 -scale-100",
];

// Ukiran sulur di keempat sudut kertas.
export function PaperCorners() {
  return CORNER_POSITIONS.map((position) => (
    <svg
      key={position}
      viewBox="0 0 32 32"
      aria-hidden="true"
      fill="none"
      className={`pointer-events-none absolute size-8 stroke-bronze short-desktop:size-5 ${position}`}
      strokeWidth="1.6"
      strokeLinecap="round"
    >
      <path d="M2 30V8a6 6 0 0 1 6-6h22" />
      <path d="M6 22c0-8 4-14 14-14" className="stroke-border-deco" />
      <path d="M8 8c4 0 6 2 6 5s-3 4-5 3-2-4 1-4" />
      <circle
        cx="8"
        cy="8"
        r="1.6"
        className="fill-gold stroke-accent-brown"
        strokeWidth="0.8"
      />
    </svg>
  ));
}
