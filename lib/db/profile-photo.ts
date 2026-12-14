import { createClient } from "@supabase/supabase-js";
import { eq } from "drizzle-orm";
import { readEnv } from "@/lib/env";
import { db } from "./client";
import { profiles } from "./schema";

// Bucket privat (ADR 0006): hanya server dengan secret key yang membaca dan menulis.
const PROFILE_PHOTO_BUCKET = "profile-photos";
const SIGNED_URL_LIFETIME_SECONDS = 60 * 60;

function photoBucket() {
  return createClient(
    readEnv("NEXT_PUBLIC_SUPABASE_URL"),
    readEnv("SUPABASE_SECRET_KEY"),
    { auth: { persistSession: false } },
  ).storage.from(PROFILE_PHOTO_BUCKET);
}

/** URL bertanda untuk setiap path. Path yang gagal ditandatangani tidak ada di hasil, jadi pemakainya kembali ke avatar Nusa. */
export async function signPhotoPaths(
  paths: string[],
): Promise<Map<string, string>> {
  if (paths.length === 0) return new Map();
  const { data, error } = await photoBucket().createSignedUrls(
    paths,
    SIGNED_URL_LIFETIME_SECONDS,
  );
  if (error || !data) return new Map();
  return new Map(
    data.flatMap(({ path, signedUrl, error: itemError }) =>
      path && signedUrl && !itemError ? [[path, signedUrl]] : [],
    ),
  );
}

/** Menandatangani semua path yang ada sekaligus; hasilnya mencari URL untuk satu path, null berarti avatar Nusa. */
export async function signOptionalPhotoPaths(
  paths: (string | null)[],
): Promise<(path: string | null) => string | null> {
  const urls = await signPhotoPaths(
    paths.filter((path): path is string => path !== null),
  );
  return (path) => (path ? (urls.get(path) ?? null) : null);
}

async function findPhotoPath(learnerId: string): Promise<string | null> {
  const [profile] = await db
    .select({ photoPath: profiles.photoPath })
    .from(profiles)
    .where(eq(profiles.id, learnerId));
  return profile?.photoPath ?? null;
}

export async function getProfilePhotoUrl(
  learnerId: string,
): Promise<string | null> {
  const photoPath = await findPhotoPath(learnerId);
  if (!photoPath) return null;
  const urls = await signPhotoPaths([photoPath]);
  return urls.get(photoPath) ?? null;
}

// shortcut: baca lalu tulis tanpa transaksi, jadi dua unggahan bersamaan bisa meninggalkan objek yatim di bucket; pakai transaksi bila sampah bucket jadi masalah.
async function setPhotoPath(
  learnerId: string,
  photoPath: string | null,
): Promise<string | null> {
  const previousPath = await findPhotoPath(learnerId);
  await db
    .update(profiles)
    .set({ photoPath })
    .where(eq(profiles.id, learnerId));
  return previousPath;
}

// Objek lama yang gagal dihapus hanya menjadi sampah di bucket, tidak merusak profil, jadi kegagalannya diabaikan.
async function removeObject(path: string | null) {
  if (!path) return;
  try {
    await photoBucket().remove([path]);
  } catch {
    // Lihat alasan di atas: profil sudah benar walau objeknya tertinggal.
  }
}

/** Unggah ke path baru agar cache browser tidak menampilkan foto lama, lalu hapus objek lama. */
export async function replaceProfilePhoto(
  learnerId: string,
  photo: Blob,
): Promise<void> {
  const path = `${learnerId}/${crypto.randomUUID()}`;
  const { error } = await photoBucket().upload(path, photo, {
    contentType: photo.type,
  });
  if (error) throw error;

  let previousPath: string | null;
  try {
    previousPath = await setPhotoPath(learnerId, path);
  } catch (saveError) {
    await removeObject(path);
    throw saveError;
  }
  await removeObject(previousPath);
}

export async function removeProfilePhoto(learnerId: string): Promise<void> {
  await removeObject(await setPhotoPath(learnerId, null));
}
