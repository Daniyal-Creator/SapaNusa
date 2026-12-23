import { ArrowRight, LockKeyhole, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { Nusa } from "@/components/nusa/nusa";
import type { NusaMood, NusaOutfit } from "@/components/nusa/rigs";
import { MegaMendung } from "@/components/ui/ornaments";
import { Ribbon } from "@/components/ui/ribbon";
import { DEMO_DUEL_PATH, LEARN_PATH } from "@/lib/auth-paths";
import { UI_TEXT } from "@/lib/ui-text";
import { SECTION_IDS } from "./landing-header";
import { SignUpBanner } from "./sign-up-banner";

const text = UI_TEXT.landing;

type FeatureVisual = {
  href: string;
  outfit: NusaOutfit;
  mood: NusaMood;
  featured?: boolean;
  needsAccount: boolean;
};

// Ruang Peran dimulai dari kartunya di halaman Main (tombol Cari Partner membuka Ruang Tunggu).
const ROLEPLAY_PATH = "/main";

// Pengunjung landing umumnya belum punya Akun, jadi Adu Kosakata diarahkan ke demo yang bisa langsung dimainkan.
const FEATURE_VISUALS: FeatureVisual[] = [
  { href: LEARN_PATH, outfit: "jv", mood: "happy", needsAccount: true },
  {
    href: DEMO_DUEL_PATH,
    outfit: "jv",
    mood: "wave",
    featured: true,
    needsAccount: false,
  },
  { href: ROLEPLAY_PATH, outfit: "su", mood: "happy", needsAccount: true },
];

export function FeaturesSection() {
  return (
    <section
      id={SECTION_IDS.features}
      className="relative overflow-hidden border-y-2 border-border-deco bg-surface/65"
    >
      <MegaMendung
        aria-hidden="true"
        className="pointer-events-none absolute top-10 -left-12 w-56 opacity-45"
      />
      <MegaMendung
        aria-hidden="true"
        className="pointer-events-none absolute top-12 -right-12 w-56 -scale-x-100 opacity-45"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-content flex-col gap-10 px-5 py-14 md:py-20">
        <div className="flex flex-col items-center gap-2.5 text-center">
          <h2>
            <Ribbon size="large">{text.featuresHeading}</Ribbon>
          </h2>
          <p className="mt-1 font-heading text-2xl font-extrabold text-heading md:text-4xl">
            {text.featuresSubheading}
          </p>
          <p className="max-w-xl text-sm leading-relaxed text-muted md:text-base">
            {text.featuresIntro}
          </p>
        </div>

        <div className="grid items-stretch gap-7 pt-4 md:grid-cols-3 md:gap-6">
          {text.features.map((feature, index) => {
            const visual = FEATURE_VISUALS[index];
            const isFeatured = Boolean(visual.featured);

            return (
              <Link
                key={feature.number}
                href={visual.href}
                className={`group relative flex flex-col justify-between rounded-3xl border-2 p-6 transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-popup focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heading ${
                  isFeatured
                    ? "border-heading bg-primary text-page shadow-button md:-translate-y-3 md:hover:-translate-y-5"
                    : "border-border-deco bg-page text-heading shadow-card"
                }`}
              >
                {/* Dekorasi lengkung lembut di dalam batas card tanpa memotong Nusa */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-[calc(1.5rem-2px)]"
                >
                  <div
                    className={`absolute -top-12 -right-10 size-52 rounded-full transition-transform duration-300 ease-out group-hover:scale-110 ${
                      isFeatured ? "bg-ribbon/65" : "bg-surface/85"
                    }`}
                  />
                  <div
                    className={`absolute -right-8 -bottom-14 size-44 rounded-full ${
                      isFeatured ? "bg-map-dark/45" : "bg-surface/55"
                    }`}
                  />
                </div>

                {/* Konten 2 kolom: Teks & tombol di kiri, Nusa di kanan agak keluar atas */}
                <div className="relative z-10 flex h-full items-stretch justify-between gap-2">
                  <div className="flex flex-1 flex-col justify-between gap-5">
                    <div className="flex flex-col items-start gap-2.5">
                      <span
                        className={`inline-flex rounded-full px-3.5 py-1 font-heading text-xs font-extrabold tracking-wider ${
                          isFeatured
                            ? "bg-page text-heading"
                            : "bg-highlight text-heading"
                        }`}
                      >
                        {feature.number}
                      </span>
                      <h3
                        className={`text-2xl leading-tight font-extrabold ${
                          isFeatured ? "text-page" : "text-heading"
                        }`}
                      >
                        {feature.title}
                      </h3>
                      <p
                        className={`text-sm leading-relaxed ${
                          isFeatured ? "text-surface/95" : "text-muted"
                        }`}
                      >
                        {feature.body}
                      </p>
                    </div>

                    <div className="flex flex-col items-start gap-2">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition-colors duration-200 ${
                          isFeatured
                            ? "bg-page text-heading group-hover:bg-gold group-hover:text-heading"
                            : "bg-highlight text-heading group-hover:bg-primary group-hover:text-page"
                        }`}
                      >
                        <span>{feature.cta}</span>
                        <ArrowRight
                          aria-hidden="true"
                          className="size-4 transition-transform duration-200 group-hover:translate-x-1.5"
                        />
                      </span>
                      <FeatureAccessNote
                        note={feature.accessNote}
                        needsAccount={visual.needsAccount}
                        isFeatured={isFeatured}
                      />
                    </div>
                  </div>

                  {/* Ilustrasi Nusa di kanan card (bergerak & membesar halus saat hover) */}
                  <div className="-mt-10 -mr-3 flex shrink-0 items-center self-center transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-3">
                    <Nusa
                      outfit={visual.outfit}
                      mood={visual.mood}
                      className="w-36 sm:w-44 md:w-32 lg:w-40"
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

type FeatureAccessNoteProps = {
  note: string;
  needsAccount: boolean;
  isFeatured: boolean;
};

function FeatureAccessNote({
  note,
  needsAccount,
  isFeatured,
}: FeatureAccessNoteProps) {
  const Icon = needsAccount ? LockKeyhole : Sparkles;
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
        isFeatured ? "text-surface/95" : "text-muted"
      }`}
    >
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      {note}
    </span>
  );
}

const STEP_IMAGES = [
  { src: "/images/cara-kerja/step-1-signup.png", width: 262, height: 258 },
  { src: "/images/cara-kerja/step-2-map.png", width: 270, height: 254 },
  { src: "/images/cara-kerja/step-3-book.png", width: 259, height: 251 },
  { src: "/images/cara-kerja/step-4-trophy.png", width: 275, height: 253 },
] as const;

export function HowItWorksSection() {
  return (
    <section
      id={SECTION_IDS.howItWorks}
      className="relative overflow-hidden bg-page"
    >
      <MegaMendung
        aria-hidden="true"
        className="pointer-events-none absolute top-14 -left-14 w-56 opacity-40"
      />
      <MegaMendung
        aria-hidden="true"
        className="pointer-events-none absolute top-16 -right-14 w-56 -scale-x-100 opacity-40"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-content flex-col gap-10 px-5 py-14 md:py-20">
        <div className="flex flex-col items-center gap-2 text-center">
          <h2>
            <Ribbon size="large">{text.howItWorksHeading}</Ribbon>
          </h2>
          <p className="max-w-lg text-sm font-medium text-muted md:text-base">
            {text.howItWorksSubheading}
          </p>
        </div>

        <ol className="grid justify-items-center gap-8 md:grid-cols-2 lg:flex lg:items-stretch lg:justify-center lg:gap-3">
          {text.steps.map((step, index) => {
            const img = STEP_IMAGES[index];
            return (
              <Fragment key={step.title}>
                <li className="flex w-full max-w-xs flex-1 flex-col items-center text-center">
                  {/* Lengkung krem + nomor + ilustrasi maskot */}
                  <div className="relative flex w-full flex-col items-center rounded-t-[7rem] bg-surface/85 px-4 pt-7 pb-3">
                    <span className="absolute -top-4 grid size-9 place-items-center rounded-full border-2 border-page bg-map-mid font-heading text-base font-extrabold text-page shadow-sm">
                      {index + 1}
                    </span>
                    <Image
                      src={img.src}
                      alt={step.imageAlt}
                      width={img.width}
                      height={img.height}
                      className="h-40 w-auto object-contain drop-shadow-sm sm:h-44"
                    />
                  </div>

                  {/* Pita judul langkah */}
                  <div className="relative z-10 -mt-2 w-[92%] rounded-xl border-2 border-border-deco bg-surface-strong px-4 py-2 shadow-sm">
                    <h3 className="font-heading text-lg font-extrabold text-heading md:text-xl">
                      {step.title}
                    </h3>
                  </div>

                  {/* Deskripsi langkah */}
                  <div className="-mt-1.5 w-[86%] flex-1 rounded-b-2xl border border-t-0 border-border-deco/80 bg-card px-4 pt-4 pb-4 shadow-card">
                    <p className="text-sm leading-relaxed text-muted">
                      {step.body}
                    </p>
                  </div>
                </li>

                {index < text.steps.length - 1 && (
                  <li
                    aria-hidden="true"
                    className="hidden shrink-0 items-center self-center lg:flex"
                  >
                    <span className="grid size-10 place-items-center rounded-full border-2 border-border-deco bg-primary text-page shadow-sm">
                      <ArrowRight className="size-5" />
                    </span>
                  </li>
                )}
              </Fragment>
            );
          })}
        </ol>

        <SignUpBanner />
      </div>
    </section>
  );
}
