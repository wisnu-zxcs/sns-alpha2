CREATE TYPE "public"."lesson_progress_status" AS ENUM('in_progress', 'completed');--> statement-breakpoint
CREATE TYPE "public"."question_kind" AS ENUM('sound', 'character', 'meaning');--> statement-breakpoint
CREATE TABLE "competency_evidence" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" uuid NOT NULL,
	"competency_id" text NOT NULL,
	"response_id" uuid NOT NULL,
	"is_correct" boolean NOT NULL,
	"recorded_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "competency_evidence_response_competency_unique" UNIQUE("response_id","competency_id")
);
--> statement-breakpoint
CREATE TABLE "lesson_progress" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" uuid NOT NULL,
	"lesson_id" text NOT NULL,
	"status" "lesson_progress_status" DEFAULT 'in_progress' NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "lesson_progress_owner_lesson_unique" UNIQUE("owner_id","lesson_id"),
	CONSTRAINT "lesson_progress_completed_chk" CHECK ("lesson_progress"."status" <> 'completed' or "lesson_progress"."completed_at" is not null)
);
--> statement-breakpoint
CREATE TABLE "question_response" (
	"id" uuid PRIMARY KEY NOT NULL,
	"owner_id" uuid NOT NULL,
	"lesson_id" text NOT NULL,
	"question_id" text NOT NULL,
	"question_kind" "question_kind" NOT NULL,
	"item_id" text NOT NULL,
	"selected_item_id" text NOT NULL,
	"is_correct" boolean NOT NULL,
	"attempt_number" integer NOT NULL,
	"responded_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "question_response_attempt_chk" CHECK ("question_response"."attempt_number" >= 1)
);
--> statement-breakpoint
ALTER TABLE "competency_evidence" ADD CONSTRAINT "competency_evidence_owner_id_owner_profile_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."owner_profile"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "competency_evidence" ADD CONSTRAINT "competency_evidence_competency_id_competency_id_fk" FOREIGN KEY ("competency_id") REFERENCES "public"."competency"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "competency_evidence" ADD CONSTRAINT "competency_evidence_response_id_question_response_id_fk" FOREIGN KEY ("response_id") REFERENCES "public"."question_response"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_progress" ADD CONSTRAINT "lesson_progress_owner_id_owner_profile_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."owner_profile"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_progress" ADD CONSTRAINT "lesson_progress_lesson_id_lesson_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lesson"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_response" ADD CONSTRAINT "question_response_owner_id_owner_profile_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."owner_profile"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_response" ADD CONSTRAINT "question_response_lesson_id_lesson_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lesson"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_response" ADD CONSTRAINT "question_response_item_id_learning_item_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."learning_item"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_response" ADD CONSTRAINT "question_response_selected_item_id_learning_item_id_fk" FOREIGN KEY ("selected_item_id") REFERENCES "public"."learning_item"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "competency_evidence_owner_competency_idx" ON "competency_evidence" USING btree ("owner_id","competency_id");--> statement-breakpoint
CREATE INDEX "question_response_owner_question_idx" ON "question_response" USING btree ("owner_id","question_id");--> statement-breakpoint
CREATE INDEX "question_response_owner_lesson_idx" ON "question_response" USING btree ("owner_id","lesson_id");