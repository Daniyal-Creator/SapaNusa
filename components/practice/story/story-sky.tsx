import { MegaMendung } from "@/components/ui/ornaments";
import type { StoryTime } from "@/lib/tutor/practice-story";

const STORY_TIMES: readonly StoryTime[] = [
  "pagi",
  "siang",
  "sore",
  "senja",
  "malam",
];

// Langit tiap waktu; semuanya ditumpuk lalu ditukar lewat opacity agar pergantian waktu terasa mulus.
const SKY_GRADIENTS: Record<StoryTime, string> = {
  pagi: "linear-gradient(to bottom, #bfe0e4, #fdf3dc 70%)",
  siang: "linear-gradient(to bottom, #8fcde0, #e6f3e8 70%)",
  sore: "linear-gradient(to bottom, #f6c27a, #feedcf 70%)",
  senja: "linear-gradient(to bottom, #8a3a5e, #e0703a 45%, #fcd27a 80%)",
  malam: "linear-gradient(to bottom, #12203f, #3f1d3a 75%)",
};

// Posisi matahari atau bulan dalam persen layar.
const SUN_PLACES: Record<StoryTime, string> = {
  pagi: "left-[12%] top-[22%]",
  siang: "left-[48%] top-[8%]",
  sore: "left-[74%] top-[18%]",
  senja: "left-[82%] top-[36%]",
  malam: "left-[78%] top-[10%]",
};

const STARS = [
  "left-[8%] top-[8%]",
  "left-[22%] top-[18%]",
  "left-[36%] top-[6%]",
  "left-[54%] top-[14%]",
  "left-[66%] top-[24%]",
  "left-[90%] top-[20%]",
  "left-[44%] top-[28%]",
  "left-[14%] top-[32%]",
];

export function StorySky({ time }: { time: StoryTime }) {
  const isNight = time === "malam";
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
      {STORY_TIMES.map((skyTime) => (
        <div
          key={skyTime}
          className="absolute inset-0 transition-opacity duration-[1600ms] ease-standard motion-reduce:transition-none"
          style={{
            background: SKY_GRADIENTS[skyTime],
            opacity: skyTime === time ? 1 : 0,
          }}
        />
      ))}
      {STARS.map((place) => (
        <span
          key={place}
          className={`absolute size-1.5 rounded-full bg-card transition-opacity duration-[1600ms] ${place}`}
          style={{ opacity: isNight ? 0.9 : 0 }}
        />
      ))}
      <div
        className={`absolute size-16 rounded-full border-4 border-heading transition-all duration-[1600ms] ease-standard motion-reduce:transition-none sm:size-20 ${SUN_PLACES[time]} ${isNight ? "bg-silver-light" : time === "senja" ? "bg-cta" : "bg-gold"}`}
      />
      <MegaMendung className="motion-safe:animate-cloud-drift absolute top-[10%] left-[4%] w-40 opacity-60 sm:w-56" />
      <MegaMendung className="motion-safe:animate-cloud-drift-slow absolute top-[20%] right-[6%] w-36 -scale-x-100 opacity-50 sm:w-52" />
    </div>
  );
}

// Lapisan warna di atas panorama: senja menghangat, malam meredup.
export function StoryTimeTint({ time }: { time: StoryTime }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div
        className="absolute inset-0 bg-cta mix-blend-multiply transition-opacity duration-[1600ms]"
        style={{ opacity: time === "senja" ? 0.16 : 0 }}
      />
      <div
        className="absolute inset-0 bg-[#1b2650] mix-blend-multiply transition-opacity duration-[1600ms]"
        style={{ opacity: time === "malam" ? 0.42 : 0 }}
      />
    </div>
  );
}
