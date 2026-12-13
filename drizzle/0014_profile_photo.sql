ALTER TABLE "profiles" ADD COLUMN "photo_path" text;--> statement-breakpoint
-- Bucket privat (ADR 0006): tanpa policy, jadi hanya server dengan secret key yang bisa membaca dan menulis.
-- Batas ini pengaman kedua; server sudah memvalidasi hasil potongan sebelum mengunggah.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('profile-photos', 'profile-photos', false, 524288, ARRAY['image/webp', 'image/png', 'image/jpeg']);
