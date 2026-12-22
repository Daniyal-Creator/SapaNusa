import { RouteLoadingSignal } from "@/components/page-transition/route-loading-signal";
import { SkeletonBlock } from "@/components/ui/skeleton";
import { UI_TEXT } from "@/lib/ui-text";

export default function PlayLoading() {
  return (
    <div
      role="status"
      className="mx-auto flex w-full max-w-content flex-col gap-5 px-4 py-5 lg:px-8 lg:py-8"
    >
      <span className="sr-only">{UI_TEXT.loading}</span>
      <RouteLoadingSignal />
      <SkeletonBlock className="h-10 w-64 rounded-xl" />
      <div className="grid gap-4 md:grid-cols-2">
        <SkeletonBlock className="h-80 rounded-3xl" />
        <SkeletonBlock className="h-80 rounded-3xl" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <SkeletonBlock className="h-24 rounded-3xl" />
        <SkeletonBlock className="h-24 rounded-3xl" />
      </div>
    </div>
  );
}
