import { RouteLoadingSignal } from "@/components/page-transition/route-loading-signal";
import { SkeletonBlock } from "@/components/ui/skeleton";
import { UI_TEXT } from "@/lib/ui-text";

export default function ProfileLoading() {
  return (
    <div role="status" className="flex flex-col gap-5">
      <span className="sr-only">{UI_TEXT.loading}</span>
      <RouteLoadingSignal />
      <SkeletonBlock className="h-52 rounded-b-[2rem] lg:mx-8 lg:mt-6 lg:rounded-[2rem]" />
      <div className="mx-auto w-full max-w-content px-4 lg:px-8">
        <SkeletonBlock className="h-13 w-full max-w-md rounded-full" />
      </div>
      <div className="mx-auto grid w-full max-w-content gap-6 px-4 lg:grid-cols-2 lg:px-8">
        <SkeletonBlock className="h-64 rounded-3xl" />
        <SkeletonBlock className="h-64 rounded-3xl" />
      </div>
    </div>
  );
}
