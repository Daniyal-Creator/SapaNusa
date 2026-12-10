import { Nusa } from "@/components/nusa/nusa";
import { Ribbon } from "@/components/ui/ribbon";
import { UI_TEXT } from "@/lib/ui-text";
import { SECTION_IDS } from "./landing-header";

const text = UI_TEXT.landing.about;

export function AboutSection() {
  return (
    <section
      id={SECTION_IDS.about}
      className="mx-auto flex min-h-svh max-w-content flex-col justify-center gap-10 px-5 py-14"
    >
      <h2 className="text-center">
        <Ribbon size="large">{text.heading}</Ribbon>
      </h2>

      <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
        {/* Kiri: Penjelasan tanpa card */}
        <div className="flex flex-col gap-4">
          <h3 className="text-3xl leading-tight text-heading md:text-4xl">
            {text.title}
          </h3>
          <p className="text-base leading-relaxed text-heading/90 md:text-lg">
            {text.lead}
          </p>
          <p className="leading-relaxed text-muted">{text.body}</p>

          <dl className="mt-2 flex flex-wrap gap-8 border-t border-border-deco/60 pt-5">
            {text.highlights.map((item) => (
              <div key={item.label}>
                <dt className="font-heading text-3xl font-extrabold text-primary">
                  {item.value}
                </dt>
                <dd className="text-sm font-semibold text-muted">
                  {item.label}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Kanan: Maskot Nusa langsung tanpa card */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-end justify-center gap-6">
            <Nusa
              outfit="jv"
              mood="wave"
              className="w-36 motion-safe:animate-nusa-float sm:w-56 lg:w-64"
            />
            <Nusa outfit="su" mood="happy" className="w-36 sm:w-56 lg:w-64" />
          </div>
          <p className="max-w-sm text-center text-sm leading-relaxed text-muted">
            {text.nusaCaptionBody}
          </p>
        </div>
      </div>
    </section>
  );
}
