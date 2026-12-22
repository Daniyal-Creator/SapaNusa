CREATE TYPE "public"."practice_method" AS ENUM('voice', 'text');--> statement-breakpoint
ALTER TABLE "ai_sessions" ALTER COLUMN "mode" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "ai_sessions" ALTER COLUMN "turns" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "ai_sessions" ADD COLUMN "practice_method" "practice_method";--> statement-breakpoint
ALTER TABLE "ai_sessions" ADD COLUMN "topic" text;--> statement-breakpoint
ALTER TABLE "ai_sessions" ADD COLUMN "completed_tasks" integer DEFAULT 0 NOT NULL;