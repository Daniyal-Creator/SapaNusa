import { RouteLoadingSignal } from "@/components/page-transition/route-loading-signal";
import { FocusPlaceholder } from "./focus-placeholder";

/** Isi loading.tsx untuk layar tanpa navigasi: teks memuat dulu, lalu Nusa bila halamannya lama siap. */
export function FocusLoading() {
  return (
    <>
      <RouteLoadingSignal />
      <FocusPlaceholder />
    </>
  );
}
