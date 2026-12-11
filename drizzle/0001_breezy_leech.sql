CREATE TYPE "public"."user_role" AS ENUM('admin', 'editor');--> statement-breakpoint
ALTER TABLE "admins" ADD COLUMN "name" varchar(160);--> statement-breakpoint
ALTER TABLE "admins" ADD COLUMN "role" "user_role" DEFAULT 'admin' NOT NULL;--> statement-breakpoint
ALTER TABLE "admins" ADD COLUMN "is_active" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "admins" ADD COLUMN "last_login_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "admins" ADD COLUMN "updated_at" timestamp with time zone DEFAULT now() NOT NULL;