CREATE TYPE "public"."verification_status" AS ENUM('unverified', 'verified', 'derived', 'weak', 'unestablished', 'not_dua', 'duplicate');--> statement-breakpoint
ALTER TABLE "duas" ADD COLUMN "verification_status" "verification_status" DEFAULT 'unverified' NOT NULL;--> statement-breakpoint
ALTER TABLE "duas" ADD COLUMN "hadith_grade" varchar(100);--> statement-breakpoint
ALTER TABLE "duas" ADD COLUMN "grading_authority" varchar(180);--> statement-breakpoint
ALTER TABLE "duas" ADD COLUMN "editorial_notes" text;