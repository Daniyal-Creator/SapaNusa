import { SkeletonBlock } from "@/components/ui/skeleton";
import { UI_TEXT } from "@/lib/ui-text";

export default function LeaderboardLoading() {
  return (
    <div
      role="status"
      className="mx-auto flex w-full max-w-content flex-col items-center gap-5 px-4 py-5 lg:px-8 lg:py-8"
    >
      <span className="sr-only">{UI_TEXT.loading}</span>
      <SkeletonBlock className="h-10 w-64 rounded-xl" />
      <SkeletonBlock className="h-12 w-72 rounded-full" />
      <div className="grid w-full grid-cols-3 gap-2 sm:gap-4">
        <SkeletonBlock className="mt-8 h-56 rounded-2xl" />
        <SkeletonBlock className="h-56 rounded-2xl" />
        <SkeletonBlock className="mt-12 h-56 rounded-2xl" />
      </div>
      <SkeletonBlock className="h-80 w-full rounded-2xl" />
    </div>
  );
}
