CREATE TYPE "public"."fluency" AS ENUM('beginner', 'conversational', 'fluent');--> statement-breakpoint
CREATE TYPE "public"."language_role" AS ENUM('known', 'learning');--> statement-breakpoint
CREATE TABLE "user_languages" (
	"user_id" uuid NOT NULL,
	"language_code" text NOT NULL,
	"role" "language_role" NOT NULL,
	"fluency" "fluency",
	"xp" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_languages_user_id_language_code_role_pk" PRIMARY KEY("user_id","language_code","role")
);
--> statement-breakpoint
ALTER TABLE "user_languages" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "province" text;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "regency" text;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "onboarded_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "nusa_outfit" text DEFAULT 'jv' NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "is_camera_off_at_start" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "has_mascot_effects" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "user_languages" ADD CONSTRAINT "user_languages_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;