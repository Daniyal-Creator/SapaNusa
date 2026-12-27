import { RouteLoadingSignal } from "@/components/page-transition/route-loading-signal";
import { SkeletonBlock } from "@/components/ui/skeleton";
import { UI_TEXT } from "@/lib/ui-text";

const NODE_OFFSET_CLASSES = [
  "",
  "translate-x-16",
  "-translate-x-18",
  "translate-x-16",
];

export default function LearnLoading() {
  return (
    <div role="status" className="flex flex-col">
      <span className="sr-only">{UI_TEXT.loading}</span>
      <RouteLoadingSignal />
      <div className="flex flex-col gap-3 border-b-2 border-border-deco bg-surface px-4 py-2.5 lg:px-8 lg:py-6">
        <div className="flex items-center gap-2">
          <SkeletonBlock className="mr-auto h-10 w-32 rounded-full" />
          <SkeletonBlock className="h-10 w-16 rounded-full" />
          <SkeletonBlock className="h-10 w-20 rounded-full" />
        </div>
      </div>
      <div className="flex flex-col items-center gap-12 py-10">
        <SkeletonBlock className="h-8 w-56" />
        {NODE_OFFSET_CLASSES.map((offsetClass, index) => (
          <SkeletonBlock
            key={index}
            className={`size-17 rounded-full ${offsetClass}`}
          />
        ))}
      </div>
    </div>
  );
}
