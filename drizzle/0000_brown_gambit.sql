CREATE EXTENSION IF NOT EXISTS "pg_trgm";--> statement-breakpoint
CREATE TYPE "public"."dua_type" AS ENUM('quran', 'sunnah', 'general');--> statement-breakpoint
CREATE TABLE "admins" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar(320) NOT NULL,
	"password_hash" varchar(255) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "admins_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(160) NOT NULL,
	"slug" varchar(180) NOT NULL,
	"description" text,
	"icon" varchar(80),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "categories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "dua_categories" (
	"dua_id" uuid NOT NULL,
	"category_id" uuid NOT NULL,
	CONSTRAINT "dua_categories_dua_id_category_id_pk" PRIMARY KEY("dua_id","category_id")
);
--> statement-breakpoint
CREATE TABLE "dua_occasions" (
	"dua_id" uuid NOT NULL,
	"occasion_id" uuid NOT NULL,
	CONSTRAINT "dua_occasions_dua_id_occasion_id_pk" PRIMARY KEY("dua_id","occasion_id")
);
--> statement-breakpoint
CREATE TABLE "duas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"text" text NOT NULL,
	"slug" varchar(220) NOT NULL,
	"external_id" varchar(240),
	"repeat_count" integer DEFAULT 1 NOT NULL,
	"type" "dua_type" DEFAULT 'general' NOT NULL,
	"source" varchar(220),
	"source_reference" varchar(220),
	"published" boolean DEFAULT false NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "duas_slug_unique" UNIQUE("slug"),
	CONSTRAINT "duas_external_id_unique" UNIQUE("external_id")
);
--> statement-breakpoint
CREATE TABLE "occasions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(160) NOT NULL,
	"slug" varchar(180) NOT NULL,
	"description" text,
	"start_date" date,
	"end_date" date,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "occasions_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "dua_categories" ADD CONSTRAINT "dua_categories_dua_id_duas_id_fk" FOREIGN KEY ("dua_id") REFERENCES "public"."duas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dua_categories" ADD CONSTRAINT "dua_categories_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dua_occasions" ADD CONSTRAINT "dua_occasions_dua_id_duas_id_fk" FOREIGN KEY ("dua_id") REFERENCES "public"."duas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dua_occasions" ADD CONSTRAINT "dua_occasions_occasion_id_occasions_id_fk" FOREIGN KEY ("occasion_id") REFERENCES "public"."occasions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "dua_categories_dua_idx" ON "dua_categories" USING btree ("dua_id");--> statement-breakpoint
CREATE INDEX "dua_categories_category_idx" ON "dua_categories" USING btree ("category_id");--> statement-breakpoint
CREATE INDEX "dua_occasions_dua_idx" ON "dua_occasions" USING btree ("dua_id");--> statement-breakpoint
CREATE INDEX "dua_occasions_occasion_idx" ON "dua_occasions" USING btree ("occasion_id");--> statement-breakpoint
CREATE INDEX "duas_published_created_idx" ON "duas" USING btree ("published","created_at");--> statement-breakpoint
CREATE INDEX "duas_featured_idx" ON "duas" USING btree ("featured");--> statement-breakpoint
CREATE INDEX "duas_text_search_idx" ON "duas" USING gin ("text" gin_trgm_ops);