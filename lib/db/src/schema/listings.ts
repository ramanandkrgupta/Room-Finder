import { pgTable, text, numeric, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const listingTypeEnum = pgEnum("listing_type", ["hostel", "pg", "room", "flat"]);
export const genderPrefEnum = pgEnum("gender_preference", ["male", "female", "any"]);

export const listingsTable = pgTable("listings", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  type: listingTypeEnum("type").notNull(),
  description: text("description").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  genderPreference: genderPrefEnum("gender_preference").notNull().default("any"),
  furnished: boolean("furnished").notNull().default(false),
  address: text("address").notNull(),
  distanceFromCollege: text("distance_from_college").notNull(),
  amenities: text("amenities").array().notNull().default([]),
  images: text("images").array().notNull().default([]),
  ownerName: text("owner_name").notNull(),
  ownerPhone: text("owner_phone").notNull(),
  ownerEmail: text("owner_email").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertListingSchema = createInsertSchema(listingsTable).omit({
  createdAt: true,
  updatedAt: true,
});

export type InsertListing = z.infer<typeof insertListingSchema>;
export type Listing = typeof listingsTable.$inferSelect;
