import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingHeader } from "@/components/landing/landing-header";
import { Ribbon } from "@/components/ui/ribbon";
import { HOME_PATH } from "@/lib/auth-paths";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.privacy;

export const metadata: Metadata = {
  title: text.pageTitle,
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <LandingHeader hrefPrefix={HOME_PATH} />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-5 pt-6 pb-14">
        <Link
          href={HOME_PATH}
          className="inline-flex min-h-11 w-fit items-center gap-1.5 text-sm font-bold text-muted transition-colors hover:text-primary"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          {UI_TEXT.auth.backHome}
        </Link>
        <header className="flex flex-col items-center gap-3 text-center">
          <h1>
            <Ribbon size="large">{text.pageTitle}</Ribbon>
          </h1>
          <p className="text-sm font-semibold text-muted">{text.updatedAt}</p>
          <p className="leading-relaxed text-heading">{text.intro}</p>
        </header>
        {text.sections.map((section) => (
          <section
            key={section.heading}
            className="card flex flex-col gap-3 bg-card px-5 py-5"
          >
            <h2 className="text-xl">{section.heading}</h2>
            <ul className="flex list-disc flex-col gap-2 pl-5 leading-relaxed text-heading marker:text-gold">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </main>
      <LandingFooter />
    </div>
  );
}
