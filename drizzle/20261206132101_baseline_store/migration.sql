CREATE TYPE "order_status" AS ENUM('pending', 'awaiting_payment', 'paid', 'shipped', 'delivered', 'cancelled');--> statement-breakpoint
CREATE TYPE "payment_method" AS ENUM('pix', 'boleto', 'credit_card');--> statement-breakpoint
CREATE TYPE "payment_status" AS ENUM('pending', 'approved', 'rejected', 'refunded', 'cancelled');--> statement-breakpoint
CREATE TYPE "shipment_status" AS ENUM('pending', 'purchased', 'posted', 'delivered', 'cancelled');--> statement-breakpoint
CREATE TABLE "addresses" (
	"id" serial PRIMARY KEY,
	"customerId" integer NOT NULL,
	"cep" text NOT NULL,
	"street" text NOT NULL,
	"number" text NOT NULL,
	"complement" text,
	"district" text NOT NULL,
	"city" text NOT NULL,
	"state" text NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "articles" (
	"id" serial PRIMARY KEY,
	"slug" text NOT NULL UNIQUE,
	"title" text NOT NULL,
	"excerpt" text DEFAULT '' NOT NULL,
	"content" text NOT NULL,
	"coverImageUrl" text,
	"author" text DEFAULT 'Brasil Nihon Kiin' NOT NULL,
	"views" integer DEFAULT 0 NOT NULL,
	"publishedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "customers" (
	"id" serial PRIMARY KEY,
	"name" text NOT NULL,
	"email" text NOT NULL UNIQUE,
	"phone" text,
	"cpf" text,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "events" (
	"id" serial PRIMARY KEY,
	"slug" text NOT NULL UNIQUE,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"location" text,
	"startsAt" timestamp NOT NULL,
	"endsAt" timestamp,
	"articleId" integer,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "order_items" (
	"id" serial PRIMARY KEY,
	"orderId" integer NOT NULL,
	"productId" integer NOT NULL,
	"quantity" integer NOT NULL,
	"unitPriceCents" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" serial PRIMARY KEY,
	"userId" text,
	"customerId" integer NOT NULL,
	"addressId" integer NOT NULL,
	"status" "order_status" DEFAULT 'pending'::"order_status" NOT NULL,
	"subtotalCents" integer NOT NULL,
	"shippingCents" integer NOT NULL,
	"totalCents" integer NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payments" (
	"id" serial PRIMARY KEY,
	"orderId" integer NOT NULL,
	"provider" text DEFAULT 'mercado_pago' NOT NULL,
	"externalId" text,
	"method" "payment_method",
	"status" "payment_status" DEFAULT 'pending'::"payment_status" NOT NULL,
	"rawPayload" jsonb,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" serial PRIMARY KEY,
	"slug" text NOT NULL UNIQUE,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"priceCents" integer NOT NULL,
	"weightGrams" integer NOT NULL,
	"heightCm" integer NOT NULL,
	"widthCm" integer NOT NULL,
	"lengthCm" integer NOT NULL,
	"imageUrl" text,
	"stockQuantity" integer DEFAULT 0 NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "shipments" (
	"id" serial PRIMARY KEY,
	"orderId" integer NOT NULL,
	"provider" text DEFAULT 'melhor_envio' NOT NULL,
	"serviceId" text NOT NULL,
	"serviceName" text NOT NULL,
	"priceCents" integer NOT NULL,
	"trackingCode" text,
	"labelUrl" text,
	"status" "shipment_status" DEFAULT 'pending'::"shipment_status" NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY,
	"name" text NOT NULL,
	"email" text NOT NULL UNIQUE,
	"passwordHash" text NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "addresses" ADD CONSTRAINT "addresses_customerId_customers_id_fkey" FOREIGN KEY ("customerId") REFERENCES "customers"("id");--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_articleId_articles_id_fkey" FOREIGN KEY ("articleId") REFERENCES "articles"("id");--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_orderId_orders_id_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id");--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_productId_products_id_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id");--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_userId_user_id_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id");--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_customerId_customers_id_fkey" FOREIGN KEY ("customerId") REFERENCES "customers"("id");--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_addressId_addresses_id_fkey" FOREIGN KEY ("addressId") REFERENCES "addresses"("id");--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_orderId_orders_id_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id");--> statement-breakpoint
ALTER TABLE "shipments" ADD CONSTRAINT "shipments_orderId_orders_id_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id");