CREATE TABLE "divisions" (
	"id" serial PRIMARY KEY,
	"leagueId" integer NOT NULL,
	"title" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "games" (
	"id" serial PRIMARY KEY,
	"date" date NOT NULL,
	"divisionId" integer NOT NULL,
	"blackId" text NOT NULL,
	"whiteId" text NOT NULL,
	"ratingBlack" integer NOT NULL,
	"ratingDiffBlack" integer NOT NULL,
	"ratingWhite" integer NOT NULL,
	"ratingDiffWhite" integer NOT NULL,
	"handicapStones" integer,
	"handicapPoints" real,
	"komi" real,
	"result" text DEFAULT '' NOT NULL,
	"ogsLink" text,
	"aiSenseiLink" text,
	"youtubeLink" text,
	"twitchLink" text,
	"reviewed" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "league_users" (
	"id" serial PRIMARY KEY,
	"divisionId" integer NOT NULL,
	"userId" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "leagues" (
	"id" serial PRIMARY KEY,
	"title" text NOT NULL,
	"startDate" date
);
--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "admin" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "moderator" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "nick" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "ogsLink" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "country" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "description" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "rating" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "division_user_idx" ON "league_users" ("divisionId","userId");--> statement-breakpoint
ALTER TABLE "divisions" ADD CONSTRAINT "divisions_leagueId_leagues_id_fkey" FOREIGN KEY ("leagueId") REFERENCES "leagues"("id");--> statement-breakpoint
ALTER TABLE "games" ADD CONSTRAINT "games_divisionId_divisions_id_fkey" FOREIGN KEY ("divisionId") REFERENCES "divisions"("id");--> statement-breakpoint
ALTER TABLE "games" ADD CONSTRAINT "games_blackId_user_id_fkey" FOREIGN KEY ("blackId") REFERENCES "user"("id");--> statement-breakpoint
ALTER TABLE "games" ADD CONSTRAINT "games_whiteId_user_id_fkey" FOREIGN KEY ("whiteId") REFERENCES "user"("id");--> statement-breakpoint
ALTER TABLE "league_users" ADD CONSTRAINT "league_users_divisionId_divisions_id_fkey" FOREIGN KEY ("divisionId") REFERENCES "divisions"("id");--> statement-breakpoint
ALTER TABLE "league_users" ADD CONSTRAINT "league_users_userId_user_id_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id");