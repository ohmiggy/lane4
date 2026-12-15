import { sql } from "drizzle-orm";
import { check, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core"

export const clinics = pgTable("clinics", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  coach_name: text("coach_name").notNull(),
  location: text("location").notNull(),
  capacity: integer("capacity").notNull(),
  starts_at: timestamp("starts_at", {
    withTimezone: true,
  }).notNull(),
  ends_at: timestamp("ends_at", {
    withTimezone: true,
  }).notNull(),
  created_at: timestamp("created_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
  updated_at: timestamp("updated_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date())
}, (table) => [
    check(
      "clinics_capacity_positive",
      sql`${table.capacity} > 0`
    ),
    check(
      "clinics_valid_time_range",
      sql`${table.ends_at} > ${table.starts_at}`
    ),
  ]);
