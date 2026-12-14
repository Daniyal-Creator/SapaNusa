-- Kode Undangan memakai alfabet Kode Room (lib/game/room-code.ts), tanpa 0, O, 1, dan I.
-- Fungsi volatil sebagai default membuat setiap profil lama mendapat kode sendiri saat kolom ditambahkan.
CREATE FUNCTION public.generate_invite_code() RETURNS text
LANGUAGE sql VOLATILE SET search_path = '' AS $$
  SELECT string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1), '')
  FROM generate_series(1, 8);
$$;
--> statement-breakpoint
REVOKE EXECUTE ON FUNCTION public.generate_invite_code() FROM PUBLIC, anon, authenticated;
--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "invite_code" text DEFAULT public.generate_invite_code() NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_inviteCode_unique" UNIQUE("invite_code");