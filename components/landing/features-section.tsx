import { BookOpen, Swords } from "lucide-react";
import { Gunungan } from "@/components/ui/ornaments";
import { Ribbon } from "@/components/ui/ribbon";
import { UI_TEXT } from "@/lib/ui-text";
import { SECTION_IDS } from "./landing-header";

const text = UI_TEXT.landing;

const FEATURE_ICONS = [
  <BookOpen key="learn" className="size-16 text-primary" />,
  <Swords key="duel" className="size-16 text-primary" />,
  <Gunungan key="roleplay" className="h-16 w-auto" />,
];

export function FeaturesSection() {
  return (
    <section
      id={SECTION_IDS.features}
      className="border-y-2 border-border-deco bg-surface"
    >
      <div className="mx-auto flex max-w-content flex-col gap-7 px-5 py-14">
        <h2 className="text-center">
          <Ribbon size="large">{text.featuresHeading}</Ribbon>
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          {text.features.map((feature, index) => (
            <article
              key={feature.title}
              className="card flex flex-col gap-3 bg-page p-6"
            >
              {FEATURE_ICONS[index]}
              <h3 className="text-2xl">{feature.title}</h3>
              <p className="leading-relaxed text-muted">{feature.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  return (
    <section
      id={SECTION_IDS.howItWorks}
      className="mx-auto flex max-w-content flex-col gap-7 px-5 py-14"
    >
      <h2 className="text-center text-3xl md:text-4xl">
        {text.howItWorksHeading}
      </h2>
      <ol className="grid gap-5 md:grid-cols-3">
        {text.steps.map((step, index) => (
          <li
            key={step.title}
            className="flex flex-col items-center gap-2.5 text-center"
          >
            <span className="grid size-14 place-items-center rounded-full bg-gold font-heading text-2xl font-extrabold shadow-[0_0_0_6px_var(--color-highlight)]">
              {index + 1}
            </span>
            <h3 className="text-xl">{step.title}</h3>
            <p className="leading-relaxed text-muted">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
