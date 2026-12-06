CREATE TABLE "password_reset_tokens" (
	"id" serial PRIMARY KEY,
	"userId" text NOT NULL,
	"tokenHash" text NOT NULL UNIQUE,
	"expiresAt" timestamp NOT NULL,
	"usedAt" timestamp,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "password_reset_tokens" ADD CONSTRAINT "password_reset_tokens_userId_user_id_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE;