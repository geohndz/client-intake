import {
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const projectStatusEnum = pgEnum("project_status", [
  "new",
  "reviewing",
  "contacted",
  "proposal_sent",
  "accepted",
  "declined",
  "archived",
  "active",
  "completed",
]);

export const clients = pgTable("clients", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  company: varchar("company", { length: 255 }).notNull(),
  website: text("website"),
  phone: varchar("phone", { length: 64 }),
  social: text("social"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const projects = pgTable("projects", {
  id: uuid("id").defaultRandom().primaryKey(),
  clientId: uuid("client_id")
    .notNull()
    .references(() => clients.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  status: projectStatusEnum("status").notNull().default("new"),
  projectTypes: jsonb("project_types").$type<string[]>().notNull().default([]),
  budgetRange: varchar("budget_range", { length: 64 }),
  deadline: timestamp("deadline", { withTimezone: true }),
  inquiryId: varchar("inquiry_id", { length: 32 }).notNull().unique(),
  archived: integer("archived").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const questionnaires = pgTable("questionnaires", {
  id: uuid("id").defaultRandom().primaryKey(),
  projectId: uuid("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" })
    .unique(),
  responses: jsonb("responses").$type<Record<string, unknown>>().notNull(),
  submittedAt: timestamp("submitted_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const files = pgTable("files", {
  id: uuid("id").defaultRandom().primaryKey(),
  projectId: uuid("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  filename: varchar("filename", { length: 512 }).notNull(),
  storagePath: text("storage_path").notNull(),
  fileType: varchar("file_type", { length: 128 }).notNull(),
  fileSize: integer("file_size").notNull(),
  category: varchar("category", { length: 64 }).notNull().default("asset"),
  uploadedAt: timestamp("uploaded_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const notes = pgTable("notes", {
  id: uuid("id").defaultRandom().primaryKey(),
  projectId: uuid("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const inquiryCounters = pgTable("inquiry_counters", {
  year: integer("year").primaryKey(),
  lastNumber: integer("last_number").notNull().default(0),
});

export const clientsRelations = relations(clients, ({ many }) => ({
  projects: many(projects),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  client: one(clients, {
    fields: [projects.clientId],
    references: [clients.id],
  }),
  questionnaire: one(questionnaires),
  files: many(files),
  notes: many(notes),
}));

export const questionnairesRelations = relations(questionnaires, ({ one }) => ({
  project: one(projects, {
    fields: [questionnaires.projectId],
    references: [projects.id],
  }),
}));

export const filesRelations = relations(files, ({ one }) => ({
  project: one(projects, {
    fields: [files.projectId],
    references: [projects.id],
  }),
}));

export const notesRelations = relations(notes, ({ one }) => ({
  project: one(projects, {
    fields: [notes.projectId],
    references: [projects.id],
  }),
}));

export type Client = typeof clients.$inferSelect;
export type Project = typeof projects.$inferSelect;
export type Questionnaire = typeof questionnaires.$inferSelect;
export type FileRecord = typeof files.$inferSelect;
export type Note = typeof notes.$inferSelect;
export type ProjectStatus = (typeof projectStatusEnum.enumValues)[number];
