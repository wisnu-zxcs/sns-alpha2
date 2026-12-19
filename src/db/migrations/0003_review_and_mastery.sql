CREATE TYPE "public"."response_source" AS ENUM('practice', 'review');--> statement-breakpoint
CREATE TYPE "public"."review_grade" AS ENUM('again', 'hard', 'good', 'easy');--> statement-breakpoint
CREATE TABLE "review_item" (
	"owner_id" uuid NOT NULL,
	"question_id" text NOT NULL,
	"lesson_id" text NOT NULL,
	"item_id" text NOT NULL,
	"ease" real DEFAULT 2.5 NOT NULL,
	"interval_days" integer DEFAULT 0 NOT NULL,
	"repetitions" integer DEFAULT 0 NOT NULL,
	"lapses" integer DEFAULT 0 NOT NULL,
	"due_at" timestamp with time zone NOT NULL,
	"last_reviewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "review_item_owner_id_question_id_pk" PRIMARY KEY("owner_id","question_id"),
	CONSTRAINT "review_item_ease_chk" CHECK ("review_item"."ease" >= 1.3),
	CONSTRAINT "review_item_counts_chk" CHECK ("review_item"."interval_days" >= 0 and "review_item"."repetitions" >= 0 and "review_item"."lapses" >= 0)
);
--> statement-breakpoint
CREATE TABLE "review_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" uuid NOT NULL,
	"question_id" text NOT NULL,
	"response_id" uuid NOT NULL,
	"grade" "review_grade" NOT NULL,
	"confidence_set" boolean DEFAULT false NOT NULL,
	"scheduled" boolean NOT NULL,
	"ease_before" real NOT NULL,
	"interval_before" integer NOT NULL,
	"repetitions_before" integer NOT NULL,
	"lapses_before" integer NOT NULL,
	"ease_after" real NOT NULL,
	"interval_after" integer NOT NULL,
	"repetitions_after" integer NOT NULL,
	"lapses_after" integer NOT NULL,
	"due_at_after" timestamp with time zone NOT NULL,
	"reviewed_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "review_log_response_id_unique" UNIQUE("response_id")
);
--> statement-breakpoint
ALTER TABLE "question_response" ADD COLUMN "source" "response_source" DEFAULT 'practice' NOT NULL;--> statement-breakpoint
ALTER TABLE "review_item" ADD CONSTRAINT "review_item_owner_id_owner_profile_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."owner_profile"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "review_item" ADD CONSTRAINT "review_item_lesson_id_lesson_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lesson"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "review_item" ADD CONSTRAINT "review_item_item_id_learning_item_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."learning_item"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "review_log" ADD CONSTRAINT "review_log_owner_id_owner_profile_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."owner_profile"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "review_log" ADD CONSTRAINT "review_log_response_id_question_response_id_fk" FOREIGN KEY ("response_id") REFERENCES "public"."question_response"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "review_item_owner_due_idx" ON "review_item" USING btree ("owner_id","due_at");--> statement-breakpoint
CREATE INDEX "review_log_owner_question_idx" ON "review_log" USING btree ("owner_id","question_id");