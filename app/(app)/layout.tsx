import { Suspense } from "react";
import { AppNav } from "@/components/shell/app-nav";
import { LearnerSummary } from "@/components/shell/learner-summary";
import { Logo } from "@/components/shell/logo";
import { getLearner } from "@/lib/db/learning";

const SUMMARY_CLASSES = "mt-auto hidden lg:flex";

// Data pelajar dibaca per permintaan, jadi ringkasannya dialirkan setelah kerangka navigasi tampil.
async function CurrentLearnerSummary() {
  return (
    <LearnerSummary learner={await getLearner()} className={SUMMARY_CLASSES} />
  );
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-full flex-col lg:pl-64">
      <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-border-deco bg-page lg:inset-y-0 lg:right-auto lg:flex lg:w-64 lg:flex-col lg:gap-10 lg:border-t-0 lg:border-r-2 lg:bg-surface lg:px-5 lg:py-8">
        <Logo className="hidden lg:flex" />
        <AppNav />
        <Suspense fallback={null}>
          <CurrentLearnerSummary />
        </Suspense>
      </div>
      <div className="flex flex-1 flex-col pb-24 lg:pb-0">{children}</div>
    </div>
  );
}
