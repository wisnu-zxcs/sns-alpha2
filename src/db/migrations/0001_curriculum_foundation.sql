CREATE TYPE "public"."assessment_method" AS ENUM('structured_practice', 'review', 'formal_assessment');--> statement-breakpoint
CREATE TYPE "public"."competency_group" AS ENUM('kana', 'kanji', 'vocabulary', 'grammar', 'listening', 'reading', 'sentence_construction', 'functional_conversation', 'workplace_instruction', 'ssw_workplace_vocabulary', 'ssw_hygiene_sanitation');--> statement-breakpoint
CREATE TYPE "public"."content_status" AS ENUM('verified', 'reviewed_practice', 'provisional', 'experimental');--> statement-breakpoint
CREATE TYPE "public"."content_type" AS ENUM('lesson', 'item');--> statement-breakpoint
CREATE TYPE "public"."learning_item_kind" AS ENUM('kana', 'word', 'phrase');--> statement-breakpoint
CREATE TYPE "public"."ssw_level" AS ENUM('introduction', 'familiarization', 'application', 'specialization');--> statement-breakpoint
CREATE TABLE "competency" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"group" "competency_group" NOT NULL,
	"description" text NOT NULL,
	"objectives" text[] NOT NULL,
	"assessment_methods" "assessment_method"[] NOT NULL,
	"ssw_level" "ssw_level",
	"status" "content_status" DEFAULT 'provisional' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"reference_ids" text[] DEFAULT '{}'::text[] NOT NULL,
	"author" text,
	"reviewer" text,
	"created_on" date NOT NULL,
	"updated_on" date NOT NULL,
	CONSTRAINT "competency_verified_chk" CHECK ("competency"."status" <> 'verified' or ("competency"."reviewer" is not null and cardinality("competency"."reference_ids") > 0))
);
--> statement-breakpoint
CREATE TABLE "competency_prerequisite" (
	"competency_id" text NOT NULL,
	"prerequisite_id" text NOT NULL,
	CONSTRAINT "competency_prerequisite_competency_id_prerequisite_id_pk" PRIMARY KEY("competency_id","prerequisite_id"),
	CONSTRAINT "competency_prerequisite_not_self_chk" CHECK ("competency_prerequisite"."competency_id" <> "competency_prerequisite"."prerequisite_id")
);
--> statement-breakpoint
CREATE TABLE "content_competency" (
	"content_type" "content_type" NOT NULL,
	"content_id" text NOT NULL,
	"competency_id" text NOT NULL,
	CONSTRAINT "content_competency_content_type_content_id_competency_id_pk" PRIMARY KEY("content_type","content_id","competency_id")
);
--> statement-breakpoint
CREATE TABLE "content_reference" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"organization" text NOT NULL,
	"url" text,
	"publication" text,
	"accessed_on" date,
	"licence_note" text,
	"supports" text[] DEFAULT '{}'::text[] NOT NULL
);
--> statement-breakpoint
CREATE TABLE "content_release" (
	"id" text PRIMARY KEY NOT NULL,
	"version" text NOT NULL,
	"released_on" date NOT NULL,
	"notes" text NOT NULL,
	CONSTRAINT "content_release_version_unique" UNIQUE("version")
);
--> statement-breakpoint
CREATE TABLE "curriculum_module" (
	"id" text PRIMARY KEY NOT NULL,
	"stage_id" text NOT NULL,
	"title" text NOT NULL,
	"title_ja" text,
	"description" text NOT NULL,
	"position" integer NOT NULL,
	"status" "content_status" DEFAULT 'provisional' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"reference_ids" text[] DEFAULT '{}'::text[] NOT NULL,
	"author" text,
	"reviewer" text,
	"created_on" date NOT NULL,
	"updated_on" date NOT NULL,
	CONSTRAINT "curriculum_module_position_unique" UNIQUE("stage_id","position"),
	CONSTRAINT "curriculum_module_verified_chk" CHECK ("curriculum_module"."status" <> 'verified' or ("curriculum_module"."reviewer" is not null and cardinality("curriculum_module"."reference_ids") > 0))
);
--> statement-breakpoint
CREATE TABLE "learning_item" (
	"id" text PRIMARY KEY NOT NULL,
	"lesson_id" text NOT NULL,
	"position" integer NOT NULL,
	"kind" "learning_item_kind" NOT NULL,
	"text" text NOT NULL,
	"reading" text NOT NULL,
	"romaji" text NOT NULL,
	"meaning" text NOT NULL,
	"usage_note" text,
	"alternate_writing" jsonb,
	"ssw_tags" text[] DEFAULT '{}'::text[] NOT NULL,
	"status" "content_status" DEFAULT 'provisional' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"reference_ids" text[] DEFAULT '{}'::text[] NOT NULL,
	"author" text,
	"reviewer" text,
	"created_on" date NOT NULL,
	"updated_on" date NOT NULL,
	CONSTRAINT "learning_item_position_unique" UNIQUE("lesson_id","position"),
	CONSTRAINT "learning_item_verified_chk" CHECK ("learning_item"."status" <> 'verified' or ("learning_item"."reviewer" is not null and cardinality("learning_item"."reference_ids") > 0))
);
--> statement-breakpoint
CREATE TABLE "learning_stage" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"title_ja" text,
	"description" text NOT NULL,
	"position" integer NOT NULL,
	"status" "content_status" DEFAULT 'provisional' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"reference_ids" text[] DEFAULT '{}'::text[] NOT NULL,
	"author" text,
	"reviewer" text,
	"created_on" date NOT NULL,
	"updated_on" date NOT NULL,
	CONSTRAINT "learning_stage_position_unique" UNIQUE("position"),
	CONSTRAINT "learning_stage_verified_chk" CHECK ("learning_stage"."status" <> 'verified' or ("learning_stage"."reviewer" is not null and cardinality("learning_stage"."reference_ids") > 0))
);
--> statement-breakpoint
CREATE TABLE "lesson" (
	"id" text PRIMARY KEY NOT NULL,
	"unit_id" text NOT NULL,
	"position" integer NOT NULL,
	"title" text NOT NULL,
	"title_ja" text,
	"summary" text NOT NULL,
	"objectives" text[] NOT NULL,
	"sections" jsonb NOT NULL,
	"estimated_minutes" integer NOT NULL,
	"level_tags" text[] DEFAULT '{}'::text[] NOT NULL,
	"ssw_tags" text[] DEFAULT '{}'::text[] NOT NULL,
	"next_step" text NOT NULL,
	"status" "content_status" DEFAULT 'provisional' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"reference_ids" text[] DEFAULT '{}'::text[] NOT NULL,
	"author" text,
	"reviewer" text,
	"created_on" date NOT NULL,
	"updated_on" date NOT NULL,
	CONSTRAINT "lesson_position_unique" UNIQUE("unit_id","position"),
	CONSTRAINT "lesson_minutes_chk" CHECK ("lesson"."estimated_minutes" between 1 and 120),
	CONSTRAINT "lesson_verified_chk" CHECK ("lesson"."status" <> 'verified' or ("lesson"."reviewer" is not null and cardinality("lesson"."reference_ids") > 0))
);
--> statement-breakpoint
CREATE TABLE "unit" (
	"id" text PRIMARY KEY NOT NULL,
	"module_id" text NOT NULL,
	"title" text NOT NULL,
	"title_ja" text,
	"description" text NOT NULL,
	"position" integer NOT NULL,
	"status" "content_status" DEFAULT 'provisional' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"reference_ids" text[] DEFAULT '{}'::text[] NOT NULL,
	"author" text,
	"reviewer" text,
	"created_on" date NOT NULL,
	"updated_on" date NOT NULL,
	CONSTRAINT "unit_position_unique" UNIQUE("module_id","position"),
	CONSTRAINT "unit_verified_chk" CHECK ("unit"."status" <> 'verified' or ("unit"."reviewer" is not null and cardinality("unit"."reference_ids") > 0))
);
--> statement-breakpoint
ALTER TABLE "competency_prerequisite" ADD CONSTRAINT "competency_prerequisite_competency_id_competency_id_fk" FOREIGN KEY ("competency_id") REFERENCES "public"."competency"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "competency_prerequisite" ADD CONSTRAINT "competency_prerequisite_prerequisite_id_competency_id_fk" FOREIGN KEY ("prerequisite_id") REFERENCES "public"."competency"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_competency" ADD CONSTRAINT "content_competency_competency_id_competency_id_fk" FOREIGN KEY ("competency_id") REFERENCES "public"."competency"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "curriculum_module" ADD CONSTRAINT "curriculum_module_stage_id_learning_stage_id_fk" FOREIGN KEY ("stage_id") REFERENCES "public"."learning_stage"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_item" ADD CONSTRAINT "learning_item_lesson_id_lesson_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lesson"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson" ADD CONSTRAINT "lesson_unit_id_unit_id_fk" FOREIGN KEY ("unit_id") REFERENCES "public"."unit"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "unit" ADD CONSTRAINT "unit_module_id_curriculum_module_id_fk" FOREIGN KEY ("module_id") REFERENCES "public"."curriculum_module"("id") ON DELETE restrict ON UPDATE no action;