CREATE TABLE "match_queue" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"language_code" text NOT NULL,
	"level" integer NOT NULL,
	"max_level_gap" integer NOT NULL,
	"room_code" text,
	"searched_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "match_queue" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "match_queue" ADD CONSTRAINT "match_queue_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;