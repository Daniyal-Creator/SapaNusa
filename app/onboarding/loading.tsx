import { RouteLoadingSignal } from "@/components/page-transition/route-loading-signal";
import { UI_TEXT } from "@/lib/ui-text";

export default function OnboardingLoading() {
  return <RouteLoadingSignal destinationName={UI_TEXT.onboarding.pageTitle} />;
}
