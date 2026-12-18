CREATE TABLE "play_invites" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"room_id" uuid NOT NULL,
	"sender_id" uuid NOT NULL,
	"message_id" text NOT NULL,
	"recipient_id" uuid,
	"board_key" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "play_invites_one_target" CHECK (("play_invites"."recipient_id" IS NULL) <> ("play_invites"."board_key" IS NULL))
);
--> statement-breakpoint
ALTER TABLE "play_invites" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "play_invites" ADD CONSTRAINT "play_invites_room_id_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "play_invites" ADD CONSTRAINT "play_invites_sender_id_profiles_id_fk" FOREIGN KEY ("sender_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "play_invites" ADD CONSTRAINT "play_invites_recipient_id_profiles_id_fk" FOREIGN KEY ("recipient_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "play_invites_recipient_id_created_at_index" ON "play_invites" USING btree ("recipient_id","created_at");--> statement-breakpoint
CREATE INDEX "play_invites_board_key_created_at_index" ON "play_invites" USING btree ("board_key","created_at");--> statement-breakpoint
CREATE INDEX "play_invites_room_id_index" ON "play_invites" USING btree ("room_id");