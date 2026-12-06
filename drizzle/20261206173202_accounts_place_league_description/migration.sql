CREATE TABLE "playing_accounts" (
	"id" serial PRIMARY KEY,
	"userId" text NOT NULL,
	"server" text NOT NULL,
	"account" text NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "leagues" ADD COLUMN "description" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "state" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "city" text;--> statement-breakpoint
ALTER TABLE "playing_accounts" ADD CONSTRAINT "playing_accounts_userId_user_id_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
INSERT INTO "playing_accounts" ("userId", "server", "account") SELECT "id", 'OGS', "nick" FROM "user" WHERE "nick" <> '';
