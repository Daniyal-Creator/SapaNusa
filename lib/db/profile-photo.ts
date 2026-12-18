import { createClient } from "@supabase/supabase-js";
import { eq } from "drizzle-orm";
import { readEnv } from "@/lib/env";
import {
  findExpressionAvatarSrc,
  nusaExpressionSchema,
  type NusaExpression,
  type ProfilePicture,
} from "@/lib/nusa-avatar";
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
async function signPhotoPaths(paths: string[]): Promise<Map<string, string>> {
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

/** Sumber gambar profil satu Akun: Foto Profil, Avatar Ekspresi, atau keduanya kosong. */
export type ProfilePictureSource = {
  nusaOutfit: string;
  photoPath: string | null;
  avatarExpression: string | null;
};

/** Menandatangani semua foto sekaligus; hasilnya memberi URL gambar profil satu Akun, null berarti avatar Nusa bawaan busananya. */
export async function resolveProfilePictures(
  sources: ProfilePictureSource[],
): Promise<(source: ProfilePictureSource) => string | null> {
  const urls = await signPhotoPaths(
    sources.flatMap(({ photoPath }) => (photoPath ? [photoPath] : [])),
  );
  return ({ nusaOutfit, photoPath, avatarExpression }) =>
    photoPath
      ? (urls.get(photoPath) ?? null)
      : findExpressionAvatarSrc(nusaOutfit, avatarExpression);
}

async function findPictureSource(
  learnerId: string,
): Promise<ProfilePictureSource | null> {
  const [profile] = await db
    .select({
      nusaOutfit: profiles.nusaOutfit,
      photoPath: profiles.photoPath,
      avatarExpression: profiles.avatarExpression,
    })
    .from(profiles)
    .where(eq(profiles.id, learnerId));
  return profile ?? null;
}

export async function getProfilePicture(
  learnerId: string,
): Promise<ProfilePicture> {
  const source = await findPictureSource(learnerId);
  if (!source) return { url: null, expression: null };
  const pictureUrlOf = await resolveProfilePictures([source]);
  const expression = nusaExpressionSchema.safeParse(source.avatarExpression);
  return {
    url: pictureUrlOf(source),
    expression: expression.success ? expression.data : null,
  };
}

type ProfilePictureChoice = Pick<
  ProfilePictureSource,
  "photoPath" | "avatarExpression"
>;

// shortcut: baca lalu tulis tanpa transaksi, jadi dua unggahan bersamaan bisa meninggalkan objek yatim di bucket; pakai transaksi bila sampah bucket jadi masalah.
/** Menyimpan gambar profil baru dan mengembalikan path Foto Profil lama untuk dihapus dari bucket. */
async function setProfilePicture(
  learnerId: string,
  choice: ProfilePictureChoice,
): Promise<string | null> {
  const previous = await findPictureSource(learnerId);
  await db.update(profiles).set(choice).where(eq(profiles.id, learnerId));
  return previous?.photoPath ?? null;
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
    previousPath = await setProfilePicture(learnerId, {
      photoPath: path,
      avatarExpression: null,
    });
  } catch (saveError) {
    await removeObject(path);
    throw saveError;
  }
  await removeObject(previousPath);
}

/** Menghapus Foto Profil maupun Avatar Ekspresi, jadi avatar kembali ke Nusa bawaan busananya. */
export async function removeProfilePhoto(learnerId: string): Promise<void> {
  await removeObject(
    await setProfilePicture(learnerId, {
      photoPath: null,
      avatarExpression: null,
    }),
  );
}

/** Avatar Ekspresi menggantikan Foto Profil, jadi foto lama dihapus dari bucket. */
export async function chooseAvatarExpression(
  learnerId: string,
  expression: NusaExpression,
): Promise<void> {
  await removeObject(
    await setProfilePicture(learnerId, {
      photoPath: null,
      avatarExpression: expression,
    }),
  );
}
