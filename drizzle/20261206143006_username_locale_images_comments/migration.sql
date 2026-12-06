CREATE TABLE "article_comments" (
	"id" serial PRIMARY KEY,
	"articleId" integer NOT NULL,
	"userId" text NOT NULL,
	"parentId" integer,
	"content" text NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"editedAt" timestamp
);
--> statement-breakpoint
CREATE TABLE "comment_votes" (
	"id" serial PRIMARY KEY,
	"commentId" integer NOT NULL,
	"userId" text NOT NULL,
	"value" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "images" (
	"id" text PRIMARY KEY,
	"contentType" text NOT NULL,
	"data" bytea NOT NULL,
	"uploadedBy" text,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "username" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "locale" text;--> statement-breakpoint
ALTER TABLE "user" ADD CONSTRAINT "user_username_key" UNIQUE("username");--> statement-breakpoint
CREATE UNIQUE INDEX "comment_votes_comment_user_idx" ON "comment_votes" ("commentId","userId");--> statement-breakpoint
ALTER TABLE "article_comments" ADD CONSTRAINT "article_comments_articleId_articles_id_fkey" FOREIGN KEY ("articleId") REFERENCES "articles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "article_comments" ADD CONSTRAINT "article_comments_userId_user_id_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id");--> statement-breakpoint
ALTER TABLE "comment_votes" ADD CONSTRAINT "comment_votes_commentId_article_comments_id_fkey" FOREIGN KEY ("commentId") REFERENCES "article_comments"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "comment_votes" ADD CONSTRAINT "comment_votes_userId_user_id_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id");--> statement-breakpoint
ALTER TABLE "images" ADD CONSTRAINT "images_uploadedBy_user_id_fkey" FOREIGN KEY ("uploadedBy") REFERENCES "user"("id");