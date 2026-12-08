CREATE TYPE "public"."question_direction" AS ENUM('to-regional', 'to-indonesian');--> statement-breakpoint
CREATE TABLE "duel_rounds" (
	"room_id" uuid NOT NULL,
	"round" integer NOT NULL,
	"vocabulary_word" text NOT NULL,
	"direction" "question_direction" NOT NULL,
	"prompt" text NOT NULL,
	"options" jsonb NOT NULL,
	"correct_option_index" integer NOT NULL,
	"started_at" timestamp with time zone,
	"winner_id" text,
	"locked_ids" text[] DEFAULT '{}' NOT NULL,
	CONSTRAINT "duel_rounds_room_id_round_pk" PRIMARY KEY("room_id","round")
);
--> statement-breakpoint
ALTER TABLE "duel_rounds" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "duel_rounds" ADD CONSTRAINT "duel_rounds_room_id_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;