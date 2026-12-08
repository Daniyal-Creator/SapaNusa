CREATE TYPE "public"."roleplay_outcome" AS ENUM('completed', 'forfeited');--> statement-breakpoint
CREATE TABLE "roleplay_reports" (
	"room_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"outcome" "roleplay_outcome" NOT NULL,
	"goals_completed" integer NOT NULL,
	"sentences" jsonb NOT NULL,
	"warning_count" integer NOT NULL,
	"is_saved_to_profile" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "roleplay_reports_room_id_user_id_pk" PRIMARY KEY("room_id","user_id")
);
--> statement-breakpoint
ALTER TABLE "roleplay_reports" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "room_players" ADD COLUMN "peer_rating_stars" integer;--> statement-breakpoint
ALTER TABLE "room_players" ADD COLUMN "peer_rating_tags" text[];--> statement-breakpoint
ALTER TABLE "roleplay_reports" ADD CONSTRAINT "roleplay_reports_room_id_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "roleplay_reports" ADD CONSTRAINT "roleplay_reports_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;