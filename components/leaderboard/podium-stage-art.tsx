import type { CSSProperties } from "react";
import { PODIUM_CHAMPION_BURST_DELAY_MS } from "@/lib/leaderboard-podium";

// Sorot emas mulai menyala sedikit sebelum Juara 1 menyentuh podium.
const SPOTLIGHT_LEAD_MS = 120;

const CONFETTI_PIECES = [
  {
    dx: "-92px",
    dy: "-86px",
    rotate: "-140deg",
    color: "bg-gold",
    shape: "h-2.5 w-1.5 rounded-xs",
    delay: 0,
  },
  {
    dx: "-64px",
    dy: "-116px",
    rotate: "110deg",
    color: "bg-cta",
    shape: "size-2 rounded-full",
    delay: 30,
  },
  {
    dx: "-32px",
    dy: "-124px",
    rotate: "-85deg",
    color: "bg-teal",
    shape: "h-2.5 w-1.5 rounded-xs",
    delay: 50,
  },
  {
    dx: "6px",
    dy: "-132px",
    rotate: "160deg",
    color: "bg-gold-light",
    shape: "size-2.5 rotate-45 rounded-[2px]",
    delay: 20,
  },
  {
    dx: "44px",
    dy: "-120px",
    rotate: "-110deg",
    color: "bg-cta",
    shape: "h-2.5 w-1.5 rounded-xs",
    delay: 45,
  },
  {
    dx: "76px",
    dy: "-104px",
    rotate: "130deg",
    color: "bg-gold",
    shape: "size-2 rounded-full",
    delay: 15,
  },
  {
    dx: "98px",
    dy: "-76px",
    rotate: "-150deg",
    color: "bg-paddy",
    shape: "h-2.5 w-1.5 rounded-xs",
    delay: 65,
  },
  {
    dx: "-78px",
    dy: "-48px",
    rotate: "95deg",
    color: "bg-gold-light",
    shape: "size-2 rounded-full",
    delay: 80,
  },
  {
    dx: "84px",
    dy: "-40px",
    rotate: "-95deg",
    color: "bg-teal",
    shape: "size-2 rotate-45 rounded-[2px]",
    delay: 75,
  },
  {
    dx: "-16px",
    dy: "-102px",
    rotate: "70deg",
    color: "bg-gold",
    shape: "h-2 w-2 rotate-45 rounded-[1px]",
    delay: 40,
  },
] as const;

const CHAMPION_SPARKLES = [
  { left: "10%", top: "14%", delay: "0.2s", size: "size-3.5 sm:size-4" },
  { left: "84%", top: "10%", delay: "0.9s", size: "size-3 sm:size-3.5" },
  { left: "4%", top: "46%", delay: "1.5s", size: "size-2.5 sm:size-3" },
  { left: "90%", top: "42%", delay: "2.1s", size: "size-3 sm:size-4" },
] as const;

/** Cahaya sorot emas halus & sinar berputar pelan di belakang Juara 1. */
export function ChampionSpotlight() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -top-8 left-1/2 -z-10 size-44 -translate-x-1/2 sm:size-64"
    >
      {/* Sorot, sinar, dan kilau baru menyala saat Juara 1 mendarat, lalu bernapas pelan. */}
      <div className="absolute inset-0 motion-safe:animate-podium-glow-breathe">
        <div
          className="absolute inset-0 opacity-0 motion-safe:animate-podium-spotlight-in motion-reduce:opacity-100"
          style={{
            animationDelay: `${PODIUM_CHAMPION_BURST_DELAY_MS - SPOTLIGHT_LEAD_MS}ms`,
          }}
        >
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgb(253 177 44 / 0.42) 0%, rgb(252 210 122 / 0.18) 46%, transparent 72%)",
            }}
          />
          <svg
            viewBox="0 0 200 200"
            className="absolute inset-0 size-full text-gold/25 motion-safe:animate-podium-rays"
          >
            {Array.from({ length: 12 }, (_, index) => {
              const angle = index * 30;
              return (
                <polygon
                  key={angle}
                  points="100,100 91,8 109,8"
                  fill="currentColor"
                  transform={`rotate(${angle} 100 100)`}
                />
              );
            })}
          </svg>
          {CHAMPION_SPARKLES.map(({ left, top, delay, size }, index) => (
            <svg
              key={index}
              viewBox="0 0 16 16"
              className={`absolute fill-gold drop-shadow-[0_1px_1px_rgba(75,32,2,0.2)] motion-safe:animate-podium-twinkle ${size}`}
              style={{ left, top, animationDelay: delay }}
            >
              <path d="M8 0l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" />
            </svg>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Letupan confetti perayaan tepat saat Juara 1 mendarat di puncak podium. */
export function ChampionConfetti() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-1/3 left-1/2 z-20 size-0 overflow-visible"
    >
      {CONFETTI_PIECES.map(({ dx, dy, rotate, color, shape, delay }, index) => (
        <span
          key={index}
          className={`absolute -translate-x-1/2 -translate-y-1/2 opacity-0 motion-safe:animate-podium-confetti ${color} ${shape}`}
          style={
            {
              "--confetti-dx": dx,
              "--confetti-dy": dy,
              "--confetti-rot": rotate,
              animationDelay: `${PODIUM_CHAMPION_BURST_DELAY_MS + delay}ms`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/** Latar panggung perayaan Nusantara: kilau cakrawala hangat dan siluet budaya lembut di belakang podium. */
export function StageHorizonBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl"
    >
      {/* Cahaya latar hangat yang menyatukan ketiga podium. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 75% 60% at 50% 24%, rgb(253 177 44 / 0.22) 0%, rgb(254 237 207 / 0.65) 55%, rgb(254 247 231 / 0.1) 100%)",
        }}
      />
      {/* Awan lembut di sisi kiri & kanan panggung. */}
      <svg
        viewBox="0 0 120 48"
        className="absolute top-6 left-4 w-24 text-border-deco/22 sm:w-32 motion-safe:animate-cloud-drift"
        fill="currentColor"
      >
        <path d="M18 38h82a12 12 0 0 0 2-24 18 18 0 0 0-34-4 14 14 0 0 0-24 5 11 11 0 0 0-26 9 10 10 0 0 0 0 14Z" />
      </svg>
      <svg
        viewBox="0 0 120 48"
        className="absolute top-10 right-4 w-20 text-border-deco/18 sm:w-28 motion-safe:animate-cloud-drift-slow"
        fill="currentColor"
      >
        <path d="M18 38h82a12 12 0 0 0 2-24 18 18 0 0 0-34-4 14 14 0 0 0-24 5 11 11 0 0 0-26 9 10 10 0 0 0 0 14Z" />
      </svg>
      {/* Siluet monumen & atap adat Nusantara tipis di cakrawala dasar panggung. */}
      <svg
        viewBox="0 0 960 120"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 h-24 w-full text-border-deco/18 sm:h-28"
        fill="currentColor"
      >
        {/* Bukit lembut & siluet candi kiri */}
        <path d="M0 120V92q70-20 145-6t155 8V120Z" opacity="0.65" />
        <path d="M48 92h44v-8h-8v-8h-6v-9h-6v-10h-4v10h-6v9h-6v8h-8Z" />
        <path d="M126 92h26v-7h-5v-11h-4v-14h-4v14h-4v11h-5Z" opacity="0.8" />
        {/* Rumah adat & siluet kanan */}
        <path d="M620 120V96q95-22 185-8t155 6v26Z" opacity="0.65" />
        <path d="M812 96h52v-14l10-16-24 10-12-14-12 14-24-10 10 16Z" />
        <path d="M892 98h36v-14h-6l-12-18-12 18h-6Z" opacity="0.8" />
      </svg>
    </div>
  );
}
