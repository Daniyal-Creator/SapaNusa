import { ErrorPageView } from "@/components/shell/error-page-view";
import { UI_TEXT } from "@/lib/ui-text";

export default function NotFound() {
  return (
    <ErrorPageView
      title={UI_TEXT.notFound.title}
      description={UI_TEXT.notFound.body}
      bubbles={UI_TEXT.notFound.bubbles}
      homeLabel={UI_TEXT.notFound.goHome}
    />
  );
}
