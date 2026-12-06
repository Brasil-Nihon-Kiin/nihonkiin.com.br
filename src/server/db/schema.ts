import {
  boolean,
  customType,
  date,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  real,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core"

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "bytea"
  },
})

export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "awaiting_payment",
  "paid",
  "shipped",
  "delivered",
  "cancelled",
])

export const paymentMethodEnum = pgEnum("payment_method", [
  "pix",
  "boleto",
  "credit_card",
])

export const paymentStatusEnum = pgEnum("payment_status", [
  "pending",
  "approved",
  "rejected",
  "refunded",
  "cancelled",
])

export const shipmentStatusEnum = pgEnum("shipment_status", [
  "pending",
  "purchased",
  "posted",
  "delivered",
  "cancelled",
])

// All money columns store integer cents (BRL centavos) to avoid float rounding.

export const productsTable = pgTable("products", {
  id: serial().primaryKey(),
  slug: text().notNull().unique(),
  name: text().notNull(),
  description: text().notNull().default(""),
  priceCents: integer().notNull(),
  // Needed for Melhor Envio quotes.
  weightGrams: integer().notNull(),
  heightCm: integer().notNull(),
  widthCm: integer().notNull(),
  lengthCm: integer().notNull(),
  imageUrl: text(),
  stockQuantity: integer().notNull().default(0),
  active: boolean().notNull().default(true),
  createdAt: timestamp().notNull().defaultNow(),
})

export const customersTable = pgTable("customers", {
  id: serial().primaryKey(),
  name: text().notNull(),
  email: text().notNull().unique(),
  phone: text(),
  // Cadastro de Pessoas Físicas, required by Mercado Pago for card payments.
  cpf: text(),
  createdAt: timestamp().notNull().defaultNow(),
})

export const addressesTable = pgTable("addresses", {
  id: serial().primaryKey(),
  customerId: integer()
    .notNull()
    .references(() => customersTable.id),
  cep: text().notNull(),
  street: text().notNull(),
  number: text().notNull(),
  complement: text(),
  district: text().notNull(),
  city: text().notNull(),
  state: text().notNull(),
  createdAt: timestamp().notNull().defaultNow(),
})

export const ordersTable = pgTable("orders", {
  id: serial().primaryKey(),
  // Set when the buyer was signed in at checkout; null for guest checkouts.
  userId: text().references(() => usersTable.id),
  customerId: integer()
    .notNull()
    .references(() => customersTable.id),
  addressId: integer()
    .notNull()
    .references(() => addressesTable.id),
  status: orderStatusEnum().notNull().default("pending"),
  subtotalCents: integer().notNull(),
  shippingCents: integer().notNull(),
  totalCents: integer().notNull(),
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp().notNull().defaultNow(),
})

export const orderItemsTable = pgTable("order_items", {
  id: serial().primaryKey(),
  orderId: integer()
    .notNull()
    .references(() => ordersTable.id),
  productId: integer()
    .notNull()
    .references(() => productsTable.id),
  quantity: integer().notNull(),
  unitPriceCents: integer().notNull(),
})

export const paymentsTable = pgTable("payments", {
  id: serial().primaryKey(),
  orderId: integer()
    .notNull()
    .references(() => ordersTable.id),
  provider: text().notNull().default("mercado_pago"),
  // Mercado Pago preference id, then payment id once one exists.
  externalId: text(),
  method: paymentMethodEnum(),
  status: paymentStatusEnum().notNull().default("pending"),
  rawPayload: jsonb(),
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp().notNull().defaultNow(),
})

export const shipmentsTable = pgTable("shipments", {
  id: serial().primaryKey(),
  orderId: integer()
    .notNull()
    .references(() => ordersTable.id),
  provider: text().notNull().default("melhor_envio"),
  serviceId: text().notNull(),
  serviceName: text().notNull(),
  priceCents: integer().notNull(),
  trackingCode: text(),
  labelUrl: text(),
  status: shipmentStatusEnum().notNull().default("pending"),
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp().notNull().defaultNow(),
})

export const usersTable = pgTable("user", {
  id: text()
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text().notNull(),
  email: text().notNull().unique(),
  // scrypt hash, formatted as "salt:hash" (see @server/auth/password).
  passwordHash: text().notNull(),
  // Admins can do everything a moderator can, and manage roles.
  admin: boolean().notNull().default(false),
  // Moderators manage leagues (divisions, rosters, games).
  moderator: boolean().notNull().default(false),
  // Go server nickname and profile, shown on the league table.
  nick: text().notNull().default(""),
  ogsLink: text(),
  // ISO 3166-1 alpha-2 code, e.g. "BR".
  country: text(),
  state: text(),
  city: text(),
  description: text(),
  // Profile picture: an id in `images` (see /api/avatar). Null = initials.
  avatarId: text(),
  // A small copy of it for tables (see avatarThumb); null for older pictures.
  avatarThumbId: text(),
  // Public handle (lowercase, unique), shown on comments. See @utils/username.
  username: text().unique(),
  // Preferred site language ("pt" | "es" | "en"); falls back to the cookie.
  locale: text(),
  // Only players are ranked and can join leagues; admins switch this on.
  player: boolean().notNull().default(false),
  // Go rating; 2000+ is dan, see ratingToRank in @utils/league.
  rating: integer().notNull().default(0),
  createdAt: timestamp().notNull().defaultNow(),
})

// What visitors send through the suggestions form on the About page.
export const suggestionsTable = pgTable("suggestions", {
  id: serial().primaryKey(),
  email: text().notNull(),
  // Markdown.
  description: text().notNull(),
  createdAt: timestamp().notNull().defaultNow(),
})

// Accounts a user plays on, on any Go server: one row per account.
export const playingAccountsTable = pgTable("playing_accounts", {
  id: serial().primaryKey(),
  userId: text()
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  server: text().notNull(),
  account: text().notNull(),
  createdAt: timestamp().notNull().defaultNow(),
})

export const articlesTable = pgTable("articles", {
  id: serial().primaryKey(),
  slug: text().notNull().unique(),
  title: text().notNull(),
  excerpt: text().notNull().default(""),
  content: text().notNull(),
  coverImageUrl: text(),
  author: text().notNull().default("Brasil Nihon Kiin"),
  // Drafts are visible to admins only.
  draft: boolean().notNull().default(false),
  views: integer().notNull().default(0),
  publishedAt: timestamp().notNull().defaultNow(),
})

// Images uploaded by admins for articles. Kept in the database so the site
// needs no extra storage service; served by /api/images/[id].
export const imagesTable = pgTable("images", {
  id: text()
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  contentType: text().notNull(),
  data: bytea().notNull(),
  uploadedBy: text().references(() => usersTable.id),
  createdAt: timestamp().notNull().defaultNow(),
})

export const articleCommentsTable = pgTable("article_comments", {
  id: serial().primaryKey(),
  articleId: integer()
    .notNull()
    .references(() => articlesTable.id, { onDelete: "cascade" }),
  userId: text()
    .notNull()
    .references(() => usersTable.id),
  parentId: integer(),
  content: text().notNull(),
  createdAt: timestamp().notNull().defaultNow(),
  editedAt: timestamp(),
})

export const commentVotesTable = pgTable(
  "comment_votes",
  {
    id: serial().primaryKey(),
    commentId: integer()
      .notNull()
      .references(() => articleCommentsTable.id, { onDelete: "cascade" }),
    userId: text()
      .notNull()
      .references(() => usersTable.id),
    // 1 = upvote, -1 = downvote.
    value: integer().notNull(),
  },
  (table) => [uniqueIndex("comment_votes_comment_user_idx").on(table.commentId, table.userId)],
)

export const eventsTable = pgTable("events", {
  id: serial().primaryKey(),
  slug: text().notNull().unique(),
  title: text().notNull(),
  description: text().notNull().default(""),
  location: text(),
  startsAt: timestamp().notNull(),
  endsAt: timestamp(),
  // Optional: an event can point readers to a related article for more detail.
  articleId: integer().references(() => articlesTable.id),
  // "none" | "daily" | "weekly" | "biweekly" | "monthly" (see @utils/recurrence);
  // the series runs until recurrenceUntil, or indefinitely when that is null.
  recurrence: text().notNull().default("none"),
  recurrenceUntil: timestamp(),
  createdAt: timestamp().notNull().defaultNow(),
})

export const leaguesTable = pgTable("leagues", {
  id: serial().primaryKey(),
  title: text().notNull(),
  // Markdown, shown under the title; null falls back to the default text.
  description: text(),
  startDate: date(),
})

export const divisionsTable = pgTable("divisions", {
  id: serial().primaryKey(),
  leagueId: integer()
    .notNull()
    .references(() => leaguesTable.id),
  title: text().notNull(),
})

export const leagueUsersTable = pgTable(
  "league_users",
  {
    id: serial().primaryKey(),
    divisionId: integer()
      .notNull()
      .references(() => divisionsTable.id),
    userId: text()
      .notNull()
      .references(() => usersTable.id),
  },
  (table) => [
    uniqueIndex("division_user_idx").on(table.divisionId, table.userId),
  ],
)

export const gamesTable = pgTable("games", {
  id: serial().primaryKey(),
  date: date()
    .notNull()
    .$defaultFn(() => new Date().toLocaleDateString("en-CA")),
  divisionId: integer()
    .notNull()
    .references(() => divisionsTable.id),
  blackId: text()
    .notNull()
    .references(() => usersTable.id),
  whiteId: text()
    .notNull()
    .references(() => usersTable.id),
  // Ratings before the game, and how much each changed because of it.
  ratingBlack: integer().notNull(),
  ratingDiffBlack: integer().notNull(),
  ratingWhite: integer().notNull(),
  ratingDiffWhite: integer().notNull(),
  handicapStones: integer(),
  handicapPoints: real(),
  komi: real(),
  // SGF-style result, e.g. "B+3.5" or "W+R".
  result: text().notNull().default(""),
  ogsLink: text(),
  aiSenseiLink: text(),
  youtubeLink: text(),
  twitchLink: text(),
  reviewed: boolean().notNull().default(false),
})

export const passwordResetTokensTable = pgTable("password_reset_tokens", {
  id: serial().primaryKey(),
  userId: text()
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  // sha256 of the token that was e-mailed; the token itself is never stored.
  tokenHash: text().notNull().unique(),
  expiresAt: timestamp().notNull(),
  usedAt: timestamp(),
  createdAt: timestamp().notNull().defaultNow(),
})
