CREATE TYPE "public"."jp_text_size" AS ENUM('small', 'medium', 'large');--> statement-breakpoint
CREATE TYPE "public"."theme_preference" AS ENUM('system', 'light', 'dark');--> statement-breakpoint
CREATE TABLE "owner_profile" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"auth_user_id" text NOT NULL,
	"email" text NOT NULL,
	"display_name" text,
	"is_singleton" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "owner_profile_auth_user_id_unique" UNIQUE("auth_user_id"),
	CONSTRAINT "owner_profile_is_singleton_unique" UNIQUE("is_singleton"),
	CONSTRAINT "owner_profile_singleton_chk" CHECK ("owner_profile"."is_singleton" = true)
);
--> statement-breakpoint
CREATE TABLE "user_settings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" uuid NOT NULL,
	"show_furigana" boolean DEFAULT true NOT NULL,
	"show_romaji" boolean DEFAULT true NOT NULL,
	"jp_text_size" "jp_text_size" DEFAULT 'medium' NOT NULL,
	"theme" "theme_preference" DEFAULT 'system' NOT NULL,
	"reading_focus" boolean DEFAULT false NOT NULL,
	"daily_study_minutes" integer DEFAULT 30 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_settings_owner_id_unique" UNIQUE("owner_id"),
	CONSTRAINT "user_settings_daily_minutes_chk" CHECK ("user_settings"."daily_study_minutes" between 5 and 480)
);
--> statement-breakpoint
ALTER TABLE "user_settings" ADD CONSTRAINT "user_settings_owner_id_owner_profile_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."owner_profile"("id") ON DELETE cascade ON UPDATE no action;