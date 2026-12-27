import { NusantaraHorizon } from "@/components/ui/nusantara-horizon";
import { MegaMendung } from "@/components/ui/ornaments";
import type { CssVariables } from "@/lib/css-variables";
import { getBackdropTone, UNIT_THEMES, type UnitTheme } from "@/lib/unit-theme";
import { UnitSilhouette } from "./unit-silhouette";

// Lapisan jauh bergeser lebih sedikit dari lapisan dekat, sehingga kedalaman terasa tanpa gerakan berlebihan.
const PARALLAX_DISTANCE_PX = {
  sky: 36,
  motif: 64,
  horizon: 96,
} as const;

const PARALLAX_LAYER_CLASS =
  "translate-x-[calc(var(--journey-progress,0)*var(--parallax-distance)*-1)] transition-[translate] duration-500 ease-standard motion-reduce:translate-x-0 motion-reduce:transition-none";

const THEME_FADE_CLASS =
  "transition-opacity duration-700 ease-standard motion-reduce:transition-none";

function parallaxDistance(distance: number): CssVariables {
  return { "--parallax-distance": `${distance}px` };
}

type CulturalBackdropProps = {
  /** Tema unit yang sedang tampil; latar berganti nuansa mengikutinya. */
  theme: UnitTheme;
};

export function CulturalBackdrop({ theme }: CulturalBackdropProps) {
  const tone = getBackdropTone(theme);
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_72%_46%_at_42%_18%,var(--color-surface)_0%,transparent_74%)] opacity-90" />
      {UNIT_THEMES.map((toneTheme) => (
        <ThemeGlow
          key={toneTheme}
          theme={toneTheme}
          isActive={toneTheme === theme}
        />
      ))}

      <div className="ornament-kawung absolute inset-x-0 top-0 h-28 [mask-image:linear-gradient(to_bottom,black,transparent)] opacity-[0.16]" />
      <div className="ornament-kawung absolute inset-y-0 left-0 hidden w-24 [mask-image:linear-gradient(to_right,black,transparent)] opacity-[0.18] xl:block" />
      <div className="ornament-kawung absolute inset-y-0 right-0 hidden w-24 [mask-image:linear-gradient(to_left,black,transparent)] opacity-[0.18] xl:block" />

      <div
        className={`absolute inset-y-0 -right-12 left-0 ${PARALLAX_LAYER_CLASS}`}
        style={parallaxDistance(PARALLAX_DISTANCE_PX.sky)}
      >
        <UpperSkySilhouettes />
      </div>

      <div
        className={`absolute top-24 right-[6%] w-48 text-primary lg:w-64 ${PARALLAX_LAYER_CLASS}`}
        style={parallaxDistance(PARALLAX_DISTANCE_PX.motif)}
      >
        {UNIT_THEMES.map((motifTheme) => (
          <UnitSilhouette
            key={motifTheme}
            theme={motifTheme}
            className={`absolute inset-x-0 top-0 ${THEME_FADE_CLASS} ${motifTheme === theme ? "opacity-[0.07]" : "opacity-0"}`}
          />
        ))}
      </div>

      <MegaMendung className="motion-safe:animate-cloud-drift absolute top-4 -left-8 w-44 opacity-45 sm:left-4 sm:w-52" />
      <MegaMendung className="motion-safe:animate-cloud-drift-slow absolute top-14 -right-10 w-44 -scale-x-100 opacity-35 sm:right-6 sm:w-52" />
      <MegaMendung className="motion-safe:animate-cloud-drift absolute top-[38%] -left-10 w-40 opacity-30 sm:left-2" />
      <MegaMendung className="motion-safe:animate-cloud-drift-slow absolute top-[54%] -right-10 hidden w-40 -scale-x-100 opacity-25 md:block" />

      {/* Di layar sempit cakrawala berdiri di atas navigasi bawah, bukan tertutup olehnya. */}
      <div
        className={`absolute top-0 bottom-18 left-0 -right-28 lg:bottom-0 ${PARALLAX_LAYER_CLASS}`}
        style={parallaxDistance(PARALLAX_DISTANCE_PX.horizon)}
      >
        <NusantaraHorizon
          horizonColor={tone.horizon}
          className="h-44 sm:h-52 lg:h-60"
        />
      </div>
    </div>
  );
}

function ThemeGlow({
  theme,
  isActive,
}: {
  theme: UnitTheme;
  isActive: boolean;
}) {
  const tone = getBackdropTone(theme);
  return (
    <div
      className={`absolute inset-0 ${THEME_FADE_CLASS} ${isActive ? "opacity-100" : "opacity-0"}`}
      style={{
        backgroundImage: `radial-gradient(ellipse 60% 42% at 70% 22%, color-mix(in srgb, ${tone.glow} 55%, transparent) 0%, transparent 72%), linear-gradient(to top, color-mix(in srgb, ${tone.haze} 60%, transparent) 0%, transparent 45%)`,
      }}
    />
  );
}

function UpperSkySilhouettes() {
  return (
    <svg
      viewBox="0 0 1440 300"
      preserveAspectRatio="xMidYMin slice"
      className="absolute inset-x-0 top-12 h-64 w-full sm:top-10 sm:h-76"
    >
      <defs>
        <linearGradient id="skyFade" x1="0" y1="0" x2="0" y2="1">
          {/* Memudar lagi di ujung bawah supaya tidak meninggalkan garis potongan di atas warna latar unit. */}
          <stop offset="0%" stopColor="var(--color-page)" stopOpacity="0" />
          <stop offset="45%" stopColor="var(--color-page)" stopOpacity="1" />
          <stop offset="100%" stopColor="var(--color-page)" stopOpacity="0" />
        </linearGradient>
      </defs>

      <circle cx="520" cy="86" r="96" className="fill-gold-light/16" />
      <circle cx="520" cy="86" r="54" className="fill-gold-light/30" />

      {/* Lapisan siluet awan lembut di langit atas */}
      <path
        d="M-40 162 C40 162 72 114 148 118 C196 80 288 86 332 132 C394 114 468 134 504 166 C562 142 642 146 686 174 L-40 174 Z"
        className="fill-surface/70"
      />
      <path
        d="M780 156 C836 124 912 126 960 152 C1018 102 1126 98 1188 142 C1256 112 1344 120 1404 156 L1480 156 L1480 182 L780 182 Z"
        className="fill-surface/65"
      />
      <path
        d="M120 206 C176 176 254 178 302 200 C354 168 438 174 476 208 C524 190 582 194 618 214 L120 214 Z"
        className="fill-surface-strong/25"
      />
      <path
        d="M890 198 C948 172 1022 174 1068 196 C1126 162 1214 166 1264 198 L1360 198 L1360 216 L890 216 Z"
        className="fill-surface-strong/22"
      />

      <rect x="0" y="160" width="1440" height="140" fill="url(#skyFade)" />
    </svg>
  );
}
