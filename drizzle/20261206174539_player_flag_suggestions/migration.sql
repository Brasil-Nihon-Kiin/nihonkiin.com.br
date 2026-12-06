CREATE TABLE "suggestions" (
	"id" serial PRIMARY KEY,
	"email" text NOT NULL,
	"description" text NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "player" boolean DEFAULT false NOT NULL;--> statement-breakpoint
UPDATE "user" SET "player" = true WHERE "rating" > 0 OR "id" IN (SELECT "userId" FROM "league_users");
