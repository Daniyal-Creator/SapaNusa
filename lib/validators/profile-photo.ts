import { z } from "zod";

const KILOBYTE = 1024;
/** Nama field FormData yang membawa hasil potongan ke server action. */
export const PHOTO_FIELD = "photo";
export const PROFILE_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
/** Batas file asli yang dipilih pengguna, dicek di browser sebelum dipotong. */
export const SOURCE_PHOTO_MAX_BYTES = 2 * KILOBYTE * KILOBYTE;
/** Hasil potongan 256 px jauh lebih kecil; sama dengan batas bucket di migrasi. */
const UPLOADED_PHOTO_MAX_BYTES = 512 * KILOBYTE;

export const sourcePhotoSchema = z.object({
  type: z.enum(PROFILE_PHOTO_TYPES),
  size: z.number().max(SOURCE_PHOTO_MAX_BYTES),
});

export const uploadedPhotoSchema = z
  .instanceof(Blob)
  .refine(
    (photo) =>
      PROFILE_PHOTO_TYPES.includes(photo.type) &&
      photo.size > 0 &&
      photo.size <= UPLOADED_PHOTO_MAX_BYTES,
  );
