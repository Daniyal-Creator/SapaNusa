import { AppNav } from "@/components/shell/app-nav";
import { LearnerSummary } from "@/components/shell/learner-summary";
import { Logo } from "@/components/shell/logo";
import { getLearner } from "@/lib/db/learning";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const learner = await getLearner();

  return (
    <div className="flex min-h-full flex-col lg:pl-64">
      <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-border-deco bg-page lg:inset-y-0 lg:right-auto lg:flex lg:w-64 lg:flex-col lg:gap-10 lg:border-t-0 lg:border-r-2 lg:bg-surface lg:px-5 lg:py-8">
        <Logo className="hidden lg:flex" />
        <AppNav />
        <LearnerSummary learner={learner} className="mt-auto hidden lg:flex" />
      </div>
      <div className="flex flex-1 flex-col pb-24 lg:pb-0">{children}</div>
    </div>
  );
}
