import { z } from "zod";

export const GOOGLE_SIGN_IN_METHOD = "google";

// Supabase mencatat semua Cara Masuk sebuah Akun di app_metadata.providers; bentuknya bebas, jadi dibaca lewat Zod.
const appMetadataSchema = z.object({
  providers: z.array(z.string()),
});

export function hasGoogleSignInMethod(appMetadata: unknown): boolean {
  const parsed = appMetadataSchema.safeParse(appMetadata);
  return (
    parsed.success && parsed.data.providers.includes(GOOGLE_SIGN_IN_METHOD)
  );
}
