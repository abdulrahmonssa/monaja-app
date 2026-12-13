import { relations, sql } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const duaTypeEnum = pgEnum("dua_type", ["quran", "sunnah", "general"]);
export const verificationStatusEnum = pgEnum("verification_status", ["unverified", "verified", "derived", "weak", "unestablished", "not_dua", "duplicate"]);
export const userRoleEnum = pgEnum("user_role", ["admin", "editor"]);

export const categories = pgTable(
  "categories",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: varchar("name", { length: 160 }).notNull(),
    slug: varchar("slug", { length: 180 }).notNull().unique(),
    description: text("description"),
    icon: varchar("icon", { length: 80 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
);

export const occasions = pgTable(
  "occasions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: varchar("name", { length: 160 }).notNull(),
    slug: varchar("slug", { length: 180 }).notNull().unique(),
    description: text("description"),
    startDate: date("start_date"),
    endDate: date("end_date"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
);

export const duas = pgTable(
  "duas",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    text: text("text").notNull(),
    slug: varchar("slug", { length: 220 }).notNull().unique(),
    externalId: varchar("external_id", { length: 240 }).unique(),
    repeatCount: integer("repeat_count").notNull().default(1),
    type: duaTypeEnum("type").notNull().default("general"),
    source: varchar("source", { length: 220 }),
    sourceReference: varchar("source_reference", { length: 220 }),
    verificationStatus: verificationStatusEnum("verification_status").notNull().default("unverified"),
    hadithGrade: varchar("hadith_grade", { length: 100 }),
    gradingAuthority: varchar("grading_authority", { length: 180 }),
    editorialNotes: text("editorial_notes"),
    published: boolean("published").notNull().default(false),
    featured: boolean("featured").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("duas_published_created_idx").on(table.published, table.createdAt),
    index("duas_featured_idx").on(table.featured),
    index("duas_text_search_idx").using("gin", sql`${table.text} gin_trgm_ops`),
  ],
);

export const duaCategories = pgTable(
  "dua_categories",
  {
    duaId: uuid("dua_id")
      .notNull()
      .references(() => duas.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
  },
  (table) => [
    primaryKey({ columns: [table.duaId, table.categoryId] }),
    index("dua_categories_dua_idx").on(table.duaId),
    index("dua_categories_category_idx").on(table.categoryId),
  ],
);

export const duaOccasions = pgTable(
  "dua_occasions",
  {
    duaId: uuid("dua_id")
      .notNull()
      .references(() => duas.id, { onDelete: "cascade" }),
    occasionId: uuid("occasion_id")
      .notNull()
      .references(() => occasions.id, { onDelete: "restrict" }),
  },
  (table) => [
    primaryKey({ columns: [table.duaId, table.occasionId] }),
    index("dua_occasions_dua_idx").on(table.duaId),
    index("dua_occasions_occasion_idx").on(table.occasionId),
  ],
);

export const admins = pgTable("admins", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  name: varchar("name", { length: 160 }),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  role: userRoleEnum("role").notNull().default("admin"),
  isActive: boolean("is_active").notNull().default(true),
  failedLoginAttempts: integer("failed_login_attempts").notNull().default(0),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const adminSessions = pgTable(
  "admin_sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    adminId: uuid("admin_id")
      .notNull()
      .references(() => admins.id, { onDelete: "cascade" }),
    tokenHash: varchar("token_hash", { length: 64 }).notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("admin_sessions_admin_idx").on(table.adminId),
    index("admin_sessions_expires_idx").on(table.expiresAt),
  ],
);

export const categoriesRelations = relations(categories, ({ many }) => ({
  duaCategories: many(duaCategories),
}));

export const occasionsRelations = relations(occasions, ({ many }) => ({
  duaOccasions: many(duaOccasions),
}));

export const duasRelations = relations(duas, ({ many }) => ({
  duaCategories: many(duaCategories),
  duaOccasions: many(duaOccasions),
}));

export const duaCategoriesRelations = relations(duaCategories, ({ one }) => ({
  dua: one(duas, {
    fields: [duaCategories.duaId],
    references: [duas.id],
  }),
  category: one(categories, {
    fields: [duaCategories.categoryId],
    references: [categories.id],
  }),
}));

export const duaOccasionsRelations = relations(duaOccasions, ({ one }) => ({
  dua: one(duas, {
    fields: [duaOccasions.duaId],
    references: [duas.id],
  }),
  occasion: one(occasions, {
    fields: [duaOccasions.occasionId],
    references: [occasions.id],
  }),
}));

export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type Occasion = typeof occasions.$inferSelect;
export type NewOccasion = typeof occasions.$inferInsert;
export type Dua = typeof duas.$inferSelect;
export type NewDua = typeof duas.$inferInsert;
export type AdminUser = typeof admins.$inferSelect;
export type NewAdminUser = typeof admins.$inferInsert;
export type AdminSession = typeof adminSessions.$inferSelect;
export type NewAdminSession = typeof adminSessions.$inferInsert;
