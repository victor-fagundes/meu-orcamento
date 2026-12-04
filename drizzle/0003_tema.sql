ALTER TABLE "user" ADD COLUMN "tema" text DEFAULT 'light' NOT NULL;--> statement-breakpoint
ALTER TABLE "user" ADD CONSTRAINT "user_tema_check" CHECK ("user"."tema" in ('light', 'dark', 'system'));