-- Teman Undangan yang sudah tercatat sebelum fitur Teman ada juga menjadi Teman Pengundangnya.
INSERT INTO "friendships" ("first_id", "second_id")
SELECT LEAST("inviter_id", "invitee_id"), GREATEST("inviter_id", "invitee_id")
FROM "invitations"
WHERE "inviter_id" <> "invitee_id"
ON CONFLICT DO NOTHING;
--> statement-breakpoint
DELETE FROM "friend_requests" AS request
USING "invitations" AS invitation
WHERE (request."sender_id" = invitation."inviter_id" AND request."receiver_id" = invitation."invitee_id")
   OR (request."sender_id" = invitation."invitee_id" AND request."receiver_id" = invitation."inviter_id");
