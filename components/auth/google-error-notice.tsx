"use client";

import { useSearchParams } from "next/navigation";
import { GOOGLE_ERROR_PARAM, GOOGLE_ERROR_VALUE } from "@/lib/auth-paths";
import { UI_TEXT } from "@/lib/ui-text";

// Callback Google mengalihkan ke /masuk dengan penanda galat bila penukaran kode gagal.
export function GoogleErrorNotice() {
  const searchParams = useSearchParams();
  if (searchParams.get(GOOGLE_ERROR_PARAM) !== GOOGLE_ERROR_VALUE) return null;

  return (
    <p
      role="alert"
      className="rounded-xl bg-danger-tint px-3 py-2 text-sm font-semibold text-danger"
    >
      {UI_TEXT.auth.google.failed}
    </p>
  );
}
