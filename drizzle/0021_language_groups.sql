CREATE TABLE "language_group_members" (
	"user_id" uuid NOT NULL,
	"language_code" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "language_group_members_user_id_language_code_pk" PRIMARY KEY("user_id","language_code")
);
--> statement-breakpoint
ALTER TABLE "language_group_members" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "language_group_members" ADD CONSTRAINT "language_group_members_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "language_group_members_language_code_index" ON "language_group_members" USING btree ("language_code");--> statement-breakpoint
-- Akun yang sudah ada menjadi anggota Grup Bahasa untuk setiap Bahasa Target-nya.
INSERT INTO "language_group_members" ("user_id", "language_code")
SELECT "user_id", "language_code"
FROM "user_languages"
WHERE "role" = 'learning'
ON CONFLICT DO NOTHING;
